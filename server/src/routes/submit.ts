import type { FastifyInstance } from 'fastify';
import { authenticateUser, createPrivilegedPocketBase } from '../pocketbase.js';
import { runJudgeBatch } from '../judge0.js';
import { rewardsForDifficulty } from '../scoring.js';
import { streakAfterSolve } from '../streak.js';
import { validateContestPolicy } from '../contestPolicy.js';

type SubmitBody = {
	questionId?: string;
	sourceCode?: string;
	language?: number | string;
};

type TestCase = {
	in?: string;
	out?: string;
};

function getBearerToken(authorizationHeader: string | undefined) {
	const [scheme, token] = authorizationHeader?.split(' ') ?? [];
	if (scheme?.toLowerCase() !== 'bearer' || !token) {
		return null;
	}
	return token;
}

function parseLanguageId(language: number | string | undefined) {
	const languageId = Number(language);
	if (!Number.isInteger(languageId) || languageId <= 0) {
		throw new Error('A valid Judge0 language id is required.');
	}
	return languageId;
}

function normalizeTestCases(value: unknown): TestCase[] {
	if (!Array.isArray(value)) {
		return [];
	}

	return value
		.map((testCase) => {
			const row = testCase as Partial<TestCase>;
			return {
				in: typeof row.in === 'string' ? row.in : '',
				out: typeof row.out === 'string' ? row.out : ''
			};
		})
		.filter((testCase) => testCase.out.length > 0);
}

async function resolveLastSolveDay(pb: Awaited<ReturnType<typeof createPrivilegedPocketBase>>, userId: string) {
	try {
		const page = await pb.collection('history').getList(1, 1, {
			filter: `user = "${userId}"`,
			sort: '-created'
		});

		if (!page.items.length) return null;
		const created = page.items[0].created as string | undefined;
		if (!created) return null;

		const date = new Date(created);
		const y = date.getFullYear();
		const m = String(date.getMonth() + 1).padStart(2, '0');
		const d = String(date.getDate()).padStart(2, '0');
		return `${y}-${m}-${d}`;
	} catch {
		return null;
	}
}

export async function registerSubmitRoute(app: FastifyInstance) {
	app.post<{ Body: SubmitBody }>('/api/submissions/run', async (request, reply) => {
		const token = getBearerToken(request.headers.authorization);
		if (!token) {
			return reply.code(401).send({ ok: false, message: 'Login required.' });
		}

		const sourceCode = request.body.sourceCode;
		if (!sourceCode?.trim()) {
			return reply.code(400).send({ ok: false, message: 'Source code is required.' });
		}

		let languageId: number;
		try {
			languageId = parseLanguageId(request.body.language);
		} catch (error) {
			return reply.code(400).send({
				ok: false,
				message: error instanceof Error ? error.message : 'Invalid language.'
			});
		}

		await authenticateUser(token);

		const questionId = request.body.questionId?.trim();
		if (!questionId) {
			const verdict = await runJudgeBatch([
				{
					languageId,
					sourceCode
				}
			]);
			const firstCase = verdict.cases[0];

			return reply.send({
				ok: true,
				mode: 'playground',
				output: firstCase?.output ?? '',
				status: firstCase?.status ?? 'Unknown',
				statusId: firstCase?.statusId
			});
		}

		const pb = await createPrivilegedPocketBase();
		const question = await pb.collection('questions').getOne(questionId);
		const testCases = normalizeTestCases(question.testCase);

		if (testCases.length === 0) {
			return reply.code(422).send({ ok: false, message: 'This question has no runnable test cases.' });
		}

		const verdict = await runJudgeBatch(
			testCases.map((testCase) => ({
				languageId,
				sourceCode,
				stdin: testCase.in,
				expectedOutput: testCase.out ?? ''
			}))
		);

		return reply.send({
			ok: true,
			mode: 'challenge',
			verdict
		});
	});

	app.post<{ Body: SubmitBody }>('/api/submissions/submit', async (request, reply) => {
		const token = getBearerToken(request.headers.authorization);
		if (!token) {
			return reply.code(401).send({ ok: false, message: 'Login required.' });
		}

		const questionId = request.body.questionId?.trim();
		const sourceCode = request.body.sourceCode;

		if (!questionId || !sourceCode?.trim()) {
			return reply.code(400).send({ ok: false, message: 'Question and source code are required.' });
		}

		let languageId: number;
		try {
			languageId = parseLanguageId(request.body.language);
		} catch (error) {
			return reply.code(400).send({
				ok: false,
				message: error instanceof Error ? error.message : 'Invalid language.'
			});
		}

		const user = await authenticateUser(token);
		const pb = await createPrivilegedPocketBase();

		const [question, existingSolvePage] = await Promise.all([
			pb.collection('questions').getOne(questionId),
			pb.collection('history').getList(1, 1, {
				filter: `user = "${user.id}" && attempted = "${questionId}"`
			})
		]);

		if (existingSolvePage.items.length > 0) {
			return reply.code(409).send({ ok: false, message: 'This question was already solved.' });
		}

		const contestPolicy = await validateContestPolicy({
			question: question as { id: string },
			userId: user.id
		});

		if (!contestPolicy.contestActive || !contestPolicy.questionBelongsToContest) {
			return reply.code(403).send({ ok: false, message: 'This question is not available right now.' });
		}

		const testCases = normalizeTestCases(question.testCase);
		if (testCases.length === 0) {
			return reply.code(422).send({ ok: false, message: 'This question has no runnable test cases.' });
		}

		const verdict = await runJudgeBatch(
			testCases.map((testCase) => ({
				languageId,
				sourceCode,
				stdin: testCase.in,
				expectedOutput: testCase.out ?? ''
			}))
		);

		if (!verdict.passed) {
			return reply.send({
				ok: true,
				solved: false,
				message: `${verdict.passedCount}/${verdict.totalCount} test cases passed.`,
				verdict
			});
		}

		const dataRecord = await pb.collection('data').getFirstListItem(`user = "${user.id}"`);
		const lastSolveDay = dataRecord.lastStreakDay ?? (await resolveLastSolveDay(pb, user.id));
		const streakFields = streakAfterSolve(dataRecord.streak ?? 0, lastSolveDay);
		const reward = rewardsForDifficulty(question.difficulty);

		await pb.collection('history').create({
			user: user.id,
			attempted: questionId
		});

		await pb.collection('data').update(dataRecord.id, {
			user: user.id,
			score: (dataRecord.score ?? 0) + reward.score,
			token: (dataRecord.token ?? 0) + reward.token,
			streak: streakFields.streak,
			lastStreakDay: streakFields.lastStreakDay
		});

		return reply.send({
			ok: true,
			solved: true,
			message: 'Submission accepted.',
			reward,
			verdict
		});
	});
}
