import type PocketBase from 'pocketbase';

/** Calendar day in local timezone, `YYYY-MM-DD` */
export function toDateKey(date: Date = new Date()): string {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, '0');
	const d = String(date.getDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
}

export function addDays(dateKey: string, delta: number): string {
	const [y, m, d] = dateKey.split('-').map(Number);
	const next = new Date(y, m - 1, d);
	next.setDate(next.getDate() + delta);
	return toDateKey(next);
}

export type StreakRecord = {
	id?: string;
	streak?: number;
	lastStreakDay?: string | null;
};

/** Streak is still valid if the user solved today or yesterday (grace until end of today). */
export function isStreakAlive(lastStreakDay: string | null | undefined, today = toDateKey()): boolean {
	if (!lastStreakDay) return false;
	return lastStreakDay === today || lastStreakDay === addDays(today, -1);
}

/** Call when loading home/nav — resets streak to 0 after a missed day. */
export function streakAfterMissedDay(
	currentStreak: number,
	lastStreakDay: string | null | undefined,
	today = toDateKey()
): number {
	if (!lastStreakDay || currentStreak === 0) return currentStreak ?? 0;
	return isStreakAlive(lastStreakDay, today) ? currentStreak : 0;
}

/** Call on first successful solve of the calendar day. */
export function streakAfterSolve(
	currentStreak: number,
	lastStreakDay: string | null | undefined,
	today = toDateKey()
): { streak: number; lastStreakDay: string } {
	if (lastStreakDay === today) {
		return { streak: currentStreak ?? 0, lastStreakDay: today };
	}
	const yesterday = addDays(today, -1);
	if (lastStreakDay === yesterday) {
		return { streak: Math.max(1, (currentStreak ?? 0) + 1), lastStreakDay: today };
	}
	// First-ever solve, or streak was broken (missed one or more days)
	return { streak: 1, lastStreakDay: today };
}

/** Most recent solve day from history, optionally excluding today (for solve-time streak calc). */
async function lastSolveDayFromHistory(
	pb: PocketBase,
	userId: string,
	excludeToday = false
): Promise<string | null> {
	try {
		let filter = `user = "${userId}"`;
		if (excludeToday) {
			const start = new Date();
			start.setHours(0, 0, 0, 0);
			filter += ` && created < "${start.toISOString()}"`;
		}
		const page = await pb.collection('history').getList(1, 1, {
			filter,
			sort: '-created'
		});
		if (!page.items.length) return null;
		return toDateKey(new Date(page.items[0].created as string));
	} catch {
		return null;
	}
}

async function resolveLastStreakDay(
	pb: PocketBase,
	userId: string,
	record: StreakRecord,
	opts?: { excludeTodayHistory?: boolean }
): Promise<string | null> {
	if (record.lastStreakDay) return record.lastStreakDay;
	return lastSolveDayFromHistory(pb, userId, opts?.excludeTodayHistory ?? false);
}

/**
 * Ensures `data.streak` is 0 when the user missed a day without solving.
 * Returns the streak value to display.
 */
export async function syncStreakForUser(pb: PocketBase, userId: string): Promise<number> {
	const record = await pb.collection('data').getFirstListItem(`user = "${userId}"`, {
		requestKey: `streak-${userId}`
	});
	const row = record as StreakRecord & { id: string };
	const lastDay = await resolveLastStreakDay(pb, userId, row);
	const current = row.streak ?? 0;
	const next = streakAfterMissedDay(current, lastDay);

	if (next !== current) {
		await pb.collection('data').update(row.id, { streak: next });
	}
	return next;
}

/** Returns streak fields to merge into a `data` update after a successful solve. */
export async function streakFieldsForSolve(
	pb: PocketBase,
	userId: string,
	record: StreakRecord
): Promise<{ streak: number; lastStreakDay: string }> {
	const lastDay = await resolveLastStreakDay(pb, userId, record, {
		excludeTodayHistory: true
	});
	return streakAfterSolve(record.streak ?? 0, lastDay);
}
