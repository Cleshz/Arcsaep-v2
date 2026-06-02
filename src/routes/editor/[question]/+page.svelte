<script lang="ts">
	// @ts-nocheck
	import { onDestroy, onMount } from 'svelte';
	import * as monaco from 'monaco-editor';
	import { currentUser, pb, judgeHeaders, judgeLink, judgeRapidApiKey } from '$lib/pocketbase';
	import { streakFieldsForSolve } from '$lib/streak';
	import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
	import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';
	import cssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker';
	import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker';
	import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';

	import { code as jsCode } from '$lib/languages/js_code';
	import { code as pyCode } from '$lib/languages/py_code';
	import { code as javaCode } from '$lib/languages/java_code';
	import { code as cCode } from '$lib/languages/c_code';
	import { code as cSCode } from '$lib/languages/cS_code';
	import Output from '../Output.svelte';
	import QuestionLoader from '$lib/Loaders/QuestionLoader.svelte';
	import CodeRunLoader from '$lib/Loaders/CodeRunLoader.svelte';
	import SubmissionSuccess from '$lib/Modal/SubmissionSuccess.svelte';
	import { Modals } from 'svelte-modals';
	import { openModal } from 'svelte-modals';
	import Timer from '../timer.svelte';
	import EditorToolbar from '../EditorToolbar.svelte';

	export let data;
	let OutputResult: string;
	let lang: number = 100;
	let currentTest: number = 0;
	let question: string;
	let questionName: string;
	let difficultyLabel = '';
	let success: number = 0;
	let difficulty: number = 0;
	const baseValue: number = 250;
	let submitButtonToggled: boolean = false;
	let running = false;

	let editorElement: HTMLDivElement;
	let editor: monaco.editor.IStandaloneCodeEditor;
	let model: monaco.editor.ITextModel;

	let testCases: any[] = [];

	let showDialog = false;
	let isNavigatingAway = false;

	function handleChange(event: Event) {
		const { value } = (event.target as HTMLSelectElement);
		if (value === 'js') loadCode(jsCode, 'javascript', 63);
		if (value === 'java') loadCode(javaCode, 'java', 62);
		if (value === 'c') loadCode(cCode, 'c', 50);
		if (value === 'py') loadCode(pyCode, 'python', 71);
		if (value === 'c#') loadCode(cSCode, 'csharp', 51);
	}

	function loadCode(code: string, language: string, id: number) {
		model = monaco.editor.createModel(code, language);
		lang = id;
		editor.setModel(model);
	}

	function preventPaste(event: ClipboardEvent) {
		event.preventDefault();
	}

	async function getQuestion() {
		const record = await pb.collection('questions').getOne(data.question);
		questionName = record.name;
		question = record.problem;
		testCases = record.testCase;
		difficultyLabel = record.difficulty ?? '';
		difficulty =
			record.difficulty === 'easy'
				? 1
				: record.difficulty === 'medium'
					? 2
					: record.difficulty === 'hard'
						? 3
						: record.difficulty === 'difficulty'
							? 4
							: difficulty;
	}

	onMount(async () => {
		self.MonacoEnvironment = {
			getWorker: function (_: any, label: string) {
				if (label === 'json') return new jsonWorker();
				if (label === 'css' || label === 'scss' || label === 'less') return new cssWorker();
				if (label === 'html' || label === 'handlebars' || label === 'razor') return new htmlWorker();
				if (label === 'typescript' || label === 'javascript') return new tsWorker();
				return new editorWorker();
			}
		};

		monaco.languages.typescript.typescriptDefaults.setEagerModelSync(true);

		editor = monaco.editor.create(editorElement, {
			automaticLayout: true,
			contextmenu: false,
			theme: 'vs-dark',
			fontSize: 14,
			minimap: { enabled: true },
			padding: { top: 12, bottom: 12 },
			scrollBeyondLastLine: false
		});

		editor.onKeyDown((event) => {
			const { keyCode, ctrlKey, metaKey } = event;
			if ((keyCode === 33 || keyCode === 52) && (metaKey || ctrlKey)) {
				event.preventDefault();
			}
		});

		loadCode(pyCode, 'python', 71);
		getQuestion();

		const onKey = (event: KeyboardEvent) => {
			if (event.ctrlKey && event.key === 's') {
				event.preventDefault();
				runCode();
			}
		};
		document.addEventListener('keydown', onKey);

		if (
			!performance.navigation ||
			performance.navigation.type !== performance.navigation.TYPE_RELOAD
		) {
			sessionStorage.removeItem('reloadTriggered');
		}

		const handleBeforeUnload = (event: BeforeUnloadEvent) => {
			if (isNavigatingAway) return;
			event.preventDefault();
			event.returnValue = '';
			sessionStorage.setItem('reloadTriggered', 'true');
		};

		window.addEventListener('beforeunload', handleBeforeUnload);

		if (
			sessionStorage.getItem('reloadTriggered') === 'true' &&
			performance.navigation.type === performance.navigation.TYPE_RELOAD
		) {
			sessionStorage.removeItem('reloadTriggered');
			showDialog = true;
		}

		return () => {
			document.removeEventListener('keydown', onKey);
			window.removeEventListener('beforeunload', handleBeforeUnload);
		};
	});

	onDestroy(() => {
		monaco?.editor.getModels().forEach((m) => m.dispose());
		editor?.dispose();
	});

	function confirmNavigation() {
		showDialog = false;
		sessionStorage.removeItem('reloadTriggered');
		isNavigatingAway = true;
		window.location.href = '/challenges';
	}

	function cancelNavigation() {
		showDialog = false;
	}

	const JUDGE_POLL_INTERVAL_MS = 700;
	const JUDGE_MAX_POLL_ATTEMPTS = 25;

	function sleep(ms: number) {
		return new Promise((resolve) => setTimeout(resolve, ms));
	}

	async function runBatch(submissions: any) {
		success = 0;
		running = true;
		OutputResult = 'wait';

		const url = `${judgeLink}/submissions/batch?base64_encoded=true&wait=false&fields=*`;
		const options = {
			method: 'POST',
			headers: judgeHeaders(true),
			body: JSON.stringify({
				submissions: submissions.map((sub) => ({
					language_id: sub.language_id,
					source_code: btoa(sub.source_code),
					stdin: sub.stdin ? btoa(sub.stdin) : undefined,
					expected_output: btoa(sub.out)
				}))
			})
		};

		try {
			const response = await fetch(url, options);
			const result = await response.json();

			const created = Array.isArray(result) ? result : result?.submissions;
			if (!Array.isArray(created)) {
				throw new Error(result?.message ?? 'Unexpected Judge0 batch response.');
			}

			let tokens = created.map((element) => element.token);

			let submissionResult;
			let attempts = 0;
			while (attempts < JUDGE_MAX_POLL_ATTEMPTS) {
				attempts += 1;
				submissionResult = await getOutput(tokens);
				const allDone = submissionResult?.submissions?.every(
					(sub) => sub.status.id !== 1 && sub.status.id !== 2
				);
				if (allDone) break;
				await sleep(JUDGE_POLL_INTERVAL_MS);
			}

			if (!submissionResult?.submissions) {
				throw new Error('Judge0 polling failed. Please try again.');
			}

			if (submissionResult) {
				let k = 0;
				submissionResult.submissions.forEach((element) => {
					testCases[k]['fail'] = element.status.id !== 3;

					if (element.stdout != null) {
						OutputResult = atob(element.stdout);
					} else {
						OutputResult = atob(element.compile_output || element.stderr);
					}
					testCases[k]['userOut'] = OutputResult;
					k += 1;
				});
			}

			testCases.forEach((testCase) => {
				if (!testCase.fail) {
					success += 1;
				}
			});
			testCases = testCases;
		} catch (error) {
			console.error(error);
		} finally {
			running = false;
		}
	}

	async function runCode() {
		const submissions = testCases.map((testCase) => ({
			language_id: lang,
			source_code: editor.getValue(),
			stdin: testCase.in,
			out: testCase.out
		}));
		await runBatch(submissions);
	}

	async function getOutput(tokens) {
		const url = `${judgeLink}/submissions/batch?tokens=${tokens}&base64_encoded=true`;

		const options = {
			method: 'GET',
			headers: judgeHeaders()
		};

		try {
			const response = await fetch(url, options);
			return await response.json();
		} catch (error) {
			console.error('Error fetching submission output:', error);
			return null;
		}
	}

	async function submitOutput() {
		if (success == 6) {
			submitButtonToggled = true;
			const userData = {
				user: $currentUser.id,
				attempted: data.question
			};

			const record = await pb.collection('data').getFirstListItem(`user = "${$currentUser.id}"`);
			let score = record['score'];
			let token = record['token'];
			let dataId = record.id;

			const streakFields = await streakFieldsForSolve(pb, $currentUser.id, {
				streak: record.streak,
				lastStreakDay: record.lastStreakDay
			});

			await pb.collection('history').create(userData);

			const newData = {
				user: $currentUser.id,
				score: score + difficulty * baseValue,
				token: token + (difficulty * baseValue) / 25,
				streak: streakFields.streak,
				lastStreakDay: streakFields.lastStreakDay
			};

			await pb.collection('data').update(dataId, newData);
			openModal(SubmissionSuccess, {
				title: 'Submission Successful!',
				message: 'Your answer has been submitted successfully.'
			});
		}
	}

	function difficultyClass(label: string): string {
		if (label === 'easy') return 'badge-easy';
		if (label === 'medium') return 'badge-medium';
		if (label === 'hard') return 'badge-hard';
		return 'badge-default';
	}

	$: passedCount = testCases.filter((t) => t.fail === false).length;
	$: currentCase = testCases[currentTest];
</script>

<div class="editor-shell flex h-screen max-h-screen flex-col overflow-hidden text-white">
	<EditorToolbar
		title={questionName || 'Loading…'}
		subtitle={questionName ? `${difficultyLabel} · Ctrl+S to run tests` : ''}
		backHref="/challenges"
		{running}
		onRun={runCode}
		onLanguageChange={handleChange}
	>
		<svelte:fragment slot="extra">
			{#if difficulty !== 0}
				<Timer countdownTime={difficulty * 60} />
			{/if}
			{#if OutputResult && OutputResult !== 'wait' && testCases.length > 0}
				<span class="hidden rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-400 sm:inline">
					{passedCount}/{testCases.length} passed
				</span>
			{/if}
		</svelte:fragment>
	</EditorToolbar>

	{#if showDialog}
		<div
			class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
			role="dialog"
			aria-modal="true"
		>
			<div class="w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900 p-6 shadow-2xl">
				<h2 class="text-lg font-semibold text-white">Leave this challenge?</h2>
				<p class="mt-2 text-sm text-zinc-400">Your progress on this page may be lost if you continue.</p>
				<div class="mt-6 flex justify-end gap-3">
					<button
						type="button"
						class="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-white/5"
						on:click={cancelNavigation}
					>
						Stay
					</button>
					<button
						type="button"
						class="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
						on:click={confirmNavigation}
					>
						Go to challenges
					</button>
				</div>
			</div>
		</div>
	{/if}

	<div class="grid min-h-0 flex-1 grid-cols-1 gap-3 p-3 lg:grid-cols-[minmax(260px,32%)_1fr]">
		<aside
			class="flex min-h-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-zinc-900/50 backdrop-blur-md"
		>
			{#if !questionName}
				<div class="flex flex-1 items-center justify-center p-6">
					<QuestionLoader />
				</div>
			{:else}
				<div class="shrink-0 border-b border-white/10 px-4 py-3">
					<div class="flex flex-wrap items-center gap-2">
						<h2 class="text-sm font-semibold text-white">{questionName}</h2>
						{#if difficultyLabel}
							<span class="difficulty-badge {difficultyClass(difficultyLabel)}">
								{difficultyLabel}
							</span>
						{/if}
					</div>
				</div>
				<div class="min-h-0 flex-1 overflow-auto px-4 py-3">
					<pre class="whitespace-pre-wrap font-sans text-sm leading-relaxed text-zinc-300">{question}</pre>
				</div>
				<p class="shrink-0 border-t border-white/10 px-4 py-2 text-[10px] text-zinc-600">
					Pasting is disabled in challenge mode.
				</p>
			{/if}
		</aside>

		<div class="flex min-h-0 flex-col gap-3">
			<div
				class="min-h-0 flex-1 overflow-hidden rounded-xl border border-white/10 bg-[#1e1e1e]"
				bind:this={editorElement}
				on:paste={preventPaste}
			></div>

			<div
				class="flex max-h-[42vh] min-h-[180px] shrink-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-zinc-900/50 backdrop-blur-md"
			>
				<div class="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-2">
					<span class="text-xs font-semibold uppercase tracking-wider text-zinc-500">Test results</span>
					{#if success === 6 && !submitButtonToggled}
						<button
							type="button"
							class="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
							on:click={submitOutput}
						>
							Submit solution
						</button>
					{/if}
				</div>

				<div class="min-h-0 flex-1 overflow-hidden p-3">
					{#if !OutputResult}
						<p class="flex h-full items-center justify-center text-sm text-zinc-500">
							Run your code to execute all test cases.
						</p>
					{:else if OutputResult === 'wait'}
						<div class="flex h-full flex-col items-center justify-center gap-3">
							<CodeRunLoader />
							<p class="text-sm text-zinc-400">Running {testCases.length} test cases…</p>
						</div>
					{:else if currentCase}
						<div class="flex h-full min-h-0 flex-col gap-2">
							<div class="flex shrink-0 gap-1.5 overflow-x-auto pb-1">
								{#each testCases as tc, index}
									<button
										type="button"
										class="test-tab
											{tc.fail === true ? 'test-tab-fail' : tc.fail === false ? 'test-tab-pass' : 'test-tab-pending'}
											{currentTest === index ? 'test-tab-active' : ''}"
										on:click={() => (currentTest = index)}
									>
										Case {tc.case ?? index + 1}
									</button>
								{/each}
							</div>
							<div class="min-h-0 flex-1">
								<Output
									input={currentCase.in}
									answer={currentCase.out}
									output={currentCase.userOut}
									passed={currentCase.fail === false
										? true
										: currentCase.fail === true
											? false
											: null}
								/>
							</div>
						</div>
					{/if}
				</div>
			</div>
		</div>
	</div>
</div>

<Modals />

<style>
	.editor-shell :global(.monaco-editor) {
		border-radius: 0.75rem;
	}

	.difficulty-badge {
		@apply rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide;
	}

	.badge-easy {
		@apply bg-emerald-500/20 text-emerald-400;
	}

	.badge-medium {
		@apply bg-amber-500/20 text-amber-400;
	}

	.badge-hard {
		@apply bg-red-500/20 text-red-400;
	}

	.badge-default {
		@apply bg-zinc-700/50 text-zinc-400;
	}

	.test-tab {
		@apply shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition;
	}

	.test-tab-pending {
		@apply border-white/10 text-zinc-500;
	}

	.test-tab-pass {
		@apply border-emerald-500/40 text-emerald-400/90;
	}

	.test-tab-fail {
		@apply border-red-500/40 text-red-400/90;
	}

	.test-tab-active.test-tab-pass {
		@apply border-emerald-600 bg-emerald-600 text-white;
	}

	.test-tab-active.test-tab-fail {
		@apply border-red-600 bg-red-600 text-white;
	}

	.test-tab-active.test-tab-pending {
		@apply border-zinc-600 bg-zinc-700 text-white;
	}

	.test-tab:not(.test-tab-active):hover {
		@apply bg-white/5;
	}
</style>
