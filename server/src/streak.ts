export type StreakRecord = {
	streak?: number;
	lastStreakDay?: string | null;
};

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

export function streakAfterSolve(
	currentStreak: number,
	lastStreakDay: string | null | undefined,
	today = toDateKey()
): { streak: number; lastStreakDay: string } {
	if (lastStreakDay === today) {
		return { streak: currentStreak ?? 0, lastStreakDay: today };
	}

	if (lastStreakDay === addDays(today, -1)) {
		return { streak: Math.max(1, (currentStreak ?? 0) + 1), lastStreakDay: today };
	}

	return { streak: 1, lastStreakDay: today };
}
