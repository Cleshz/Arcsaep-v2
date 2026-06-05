export type Difficulty = 'easy' | 'medium' | 'hard' | 'difficult';

const REWARDS: Record<Difficulty, { score: number; token: number; timerMinutes: number }> = {
	easy: { score: 250, token: 10, timerMinutes: 5 },
	medium: { score: 500, token: 20, timerMinutes: 10 },
	hard: { score: 750, token: 30, timerMinutes: 30 },
	difficult: { score: 1000, token: 40, timerMinutes: 60 }
};

export function rewardsForDifficulty(value: unknown): { score: number; token: number } {
	const difficulty = typeof value === 'string' && value in REWARDS ? (value as Difficulty) : 'easy';
	return {
		score: REWARDS[difficulty].score,
		token: REWARDS[difficulty].token
	};
}
