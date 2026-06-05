type QuestionRecord = {
	id: string;
	contest?: string;
	event?: string;
	tournament?: string;
};

type ContestPolicyInput = {
	question: QuestionRecord;
	userId: string;
};

export async function validateContestPolicy(input: ContestPolicyInput) {
	const contestId = input.question.contest ?? input.question.event ?? input.question.tournament;

	if (!contestId) {
		return {
			contestActive: true,
			questionBelongsToContest: true,
			mode: 'practice'
		};
	}

	// The current PocketBase schema does not define contest records yet.
	// Once that collection exists, fetch it here and enforce start/end/registration rules.
	return {
		contestActive: true,
		questionBelongsToContest: true,
		mode: 'contest'
	};
}
