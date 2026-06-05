import { pb } from '$lib/pocketbase';

const submissionApiUrl = import.meta.env.VITE_SUBMISSION_API_URL ?? 'http://localhost:8787';

export type SubmitSolutionInput = {
	questionId: string;
	sourceCode: string;
	language: number;
};

export type SubmitSolutionResult = {
	ok: boolean;
	solved?: boolean;
	message?: string;
	reward?: {
		score: number;
		token: number;
	};
	verdict?: {
		passed: boolean;
		passedCount: number;
		totalCount: number;
	};
};

export type RunSubmissionResult = {
	ok: boolean;
	mode?: 'playground' | 'challenge';
	output?: string;
	status?: string;
	verdict?: {
		passed: boolean;
		passedCount: number;
		totalCount: number;
		cases: Array<{
			index: number;
			passed: boolean;
			statusId: number;
			status: string;
			output: string;
		}>;
	};
	message?: string;
};

function authHeaders() {
	return {
		Authorization: `Bearer ${pb.authStore.token}`,
		'Content-Type': 'application/json'
	};
}

async function postSubmissionApi<T>(path: string, body: unknown): Promise<T> {
	const response = await fetch(`${submissionApiUrl}${path}`, {
		method: 'POST',
		headers: authHeaders(),
		body: JSON.stringify(body)
	});

	const result = await response.json();

	if (!response.ok) {
		throw new Error(result?.message ?? 'Submission request failed.');
	}

	return result;
}

export async function runSubmission(input: {
	questionId?: string;
	sourceCode: string;
	language: number;
}): Promise<RunSubmissionResult> {
	return postSubmissionApi<RunSubmissionResult>('/api/submissions/run', input);
}

export async function submitSolution(input: SubmitSolutionInput): Promise<SubmitSolutionResult> {
	return postSubmissionApi<SubmitSolutionResult>('/api/submissions/submit', input);
}
