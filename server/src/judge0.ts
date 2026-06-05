import { config } from './config.js';

type JudgeSubmissionInput = {
	languageId: number;
	sourceCode: string;
	stdin?: string;
	expectedOutput?: string;
};

type JudgeSubmissionResult = {
	stdout?: string | null;
	stderr?: string | null;
	compile_output?: string | null;
	status: {
		id: number;
		description?: string;
	};
};

const JUDGE_POLL_INTERVAL_MS = 700;
const JUDGE_MAX_POLL_ATTEMPTS = 25;

function encodeBase64(value: string): string {
	return Buffer.from(value, 'utf8').toString('base64');
}

function decodeBase64(value: string | null | undefined): string {
	if (!value) return '';
	return Buffer.from(value, 'base64').toString('utf8');
}

function judgeHeaders(withJsonContentType = false): Record<string, string> {
	const headers: Record<string, string> = {};
	if (config.judge0RapidApiHost) {
		headers['x-rapidapi-host'] = config.judge0RapidApiHost;
	}
	if (config.judge0RapidApiKey) {
		headers['x-rapidapi-key'] = config.judge0RapidApiKey;
	}
	if (withJsonContentType) {
		headers['Content-Type'] = 'application/json';
	}
	return headers;
}

function sleep(ms: number) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson(url: string, init: RequestInit) {
	const response = await fetch(url, init);
	const data = await response.json();

	if (!response.ok) {
		throw new Error(data?.message ?? `Judge0 returned ${response.status}`);
	}

	return data;
}

export async function runJudgeBatch(submissions: JudgeSubmissionInput[]) {
	const createUrl = `${config.judge0Url}/submissions/batch?base64_encoded=true&wait=false&fields=*`;
	const createdResult = await fetchJson(createUrl, {
		method: 'POST',
		headers: judgeHeaders(true),
		body: JSON.stringify({
			submissions: submissions.map((submission) => ({
				language_id: submission.languageId,
				source_code: encodeBase64(submission.sourceCode),
				stdin: submission.stdin ? encodeBase64(submission.stdin) : undefined,
				expected_output:
					typeof submission.expectedOutput === 'string'
						? encodeBase64(submission.expectedOutput)
						: undefined
			}))
		})
	});

	const created = Array.isArray(createdResult) ? createdResult : createdResult?.submissions;
	if (!Array.isArray(created)) {
		throw new Error(createdResult?.message ?? 'Unexpected Judge0 batch response.');
	}

	const tokens = created.map((submission) => submission.token).filter(Boolean);
	if (tokens.length !== submissions.length) {
		throw new Error('Judge0 did not return a token for every test case.');
	}

	let result: { submissions?: JudgeSubmissionResult[] } | null = null;
	for (let attempt = 0; attempt < JUDGE_MAX_POLL_ATTEMPTS; attempt += 1) {
		const pollUrl = `${config.judge0Url}/submissions/batch?tokens=${tokens.join(',')}&base64_encoded=true`;
		result = await fetchJson(pollUrl, {
			method: 'GET',
			headers: judgeHeaders()
		});

		const allDone = result.submissions?.every(
			(submission) => submission.status.id !== 1 && submission.status.id !== 2
		);

		if (allDone) break;
		await sleep(JUDGE_POLL_INTERVAL_MS);
	}

	if (!result?.submissions) {
		throw new Error('Judge0 polling failed.');
	}

	const cases = result.submissions.map((submission, index) => ({
		index,
		passed: submission.status.id === 3,
		statusId: submission.status.id,
		status: submission.status.description ?? 'Unknown',
		output: decodeBase64(submission.stdout ?? submission.compile_output ?? submission.stderr)
	}));

	return {
		passed: cases.every((testCase) => testCase.passed),
		passedCount: cases.filter((testCase) => testCase.passed).length,
		totalCount: cases.length,
		cases
	};
}
