<script lang="ts">
	// @ts-nocheck 
	import FaPlay from 'svelte-icons/fa/FaPlay.svelte';
	import { onDestroy, onMount } from 'svelte';
	import * as monaco from 'monaco-editor';
	import { pb } from '$lib/pocketbase';
	import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
	import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';
	import cssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker';
	import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker';
	import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';

	import { code as jsCode } from '$lib/languages/js_code';
	import { code as pyCode } from '$lib/languages/py_code';
	import { code as javaCode } from '$lib/languages/java_code';
	import { code as cCode } from '$lib/languages/c_code';
	import Output from '../Output.svelte';
	import QuestionLoader from '$lib/Loaders/QuestionLoader.svelte';
	import CodeRunLoader from '$lib/Loaders/CodeRunLoader.svelte';

	export let data;
	let OutputResult: string;
	let lang: number = 100;
	let currentTest: number = 0;
	let question: string;
	let questionName: string;

	let editorElement: HTMLDivElement;
	let editor: monaco.editor.IStandaloneCodeEditor;
	let model: monaco.editor.ITextModel;

	let testCases: any[] = [
		// { label: 'Test Case 1', fail: true },
		// { label: 'Test Case 2', fail: false },
		// { label: 'Test Case 3', fail: false },
		// { label: 'Test Case 4', fail: false },
		// { label: 'Test Case 5', fail: false },
		// { label: 'Test Case 6', fail: false }
	];

	function handleChange(event: any) {
		const { value } = event.target;
		if (value === 'js') loadCode(jsCode, 'javascript', 63);
		if (value === 'java') loadCode(javaCode, 'java', 62);
		if (value === 'c') loadCode(cCode, 'c', 50);
		if (value === 'py') loadCode(pyCode, 'python', 71);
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
		// console.log(record);
		questionName = record.name;
		question = record.problem;
		testCases = record.testCase;
		// console.log(testCases)
	}

	onMount(async () => {
		self.MonacoEnvironment = {
			getWorker: function (_: any, label: string) {
				if (label === 'json') {
					return new jsonWorker();
				}
				if (label === 'css' || label === 'scss' || label === 'less') {
					return new cssWorker();
				}
				if (label === 'html' || label === 'handlebars' || label === 'razor') {
					return new htmlWorker();
				}
				if (label === 'typescript' || label === 'javascript') {
					return new tsWorker();
				}
				return new editorWorker();
			}
		};

		monaco.languages.typescript.typescriptDefaults.setEagerModelSync(true);

		editor = monaco.editor.create(editorElement, {
			automaticLayout: true,
			contextmenu: false,
			theme: 'vs-dark',
			fontSize: 18,
		});

			// Disable pasting using key event detection
			editor.onKeyDown((event) => {
				const { keyCode, ctrlKey, metaKey } = event;
				// Check for common paste shortcuts (Ctrl+V / Cmd+V)
				if ((keyCode === 33 || keyCode === 52) && (metaKey || ctrlKey)) {
					event.preventDefault();
					console.log("Pasting is disabled");
				}
			});

		loadCode(pyCode, 'python', 71);
		getQuestion();
	});

	onDestroy(() => {
		monaco?.editor.getModels().forEach((model) => model.dispose());
		editor?.dispose();
	});

	async function runBatch(submissions: any) {
		OutputResult = 'wait';
		const url =
			'https://judge.arcsaep.site/submissions/batch?base64_encoded=true&wait=false&fields=*';
		const options = {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'x-rapidapi-host': 'judge0-ce.p.rapidapi.com'
			},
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
			// console.log(result);
			let tokens = [];
			result.forEach((element) => {
				tokens.push(element.token);
			});
			// console.log(tokens);
			let statusCode = 1;
			let submissionResult;
			while (statusCode == 1 || statusCode == 2) {
				try {
					submissionResult = await getOutput(tokens);
					statusCode = submissionResult.submissions['0'].status.id;
				} catch (error) {}
			}
			// console.log(submissionResult.submissions);
			if (submissionResult) {
				let k = 0;
				submissionResult.submissions.forEach((element) => {
					if (element.status.id == 3) {
						testCases[k]['fail'] = false;
					} else {
						testCases[k]['fail'] = true;
					}
					if (element.stdout != null) {
						OutputResult = atob(element.stdout);

						// console.log(OutputResult);
					} else {
						OutputResult = atob(element.compile_output || element.stderr);
					}
					testCases[k]['userOut'] = OutputResult;
					k += 1;
				});
			}
			let success=0
			testCases.forEach(testCase => {
				if(testCase.fail==false){
					success+=1
				}
				console.log(success)
			});
		} catch (error) {
			console.error(error);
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
		const url = `https://judge.arcsaep.site/submissions/batch?tokens=${tokens}&base64_encoded=true`;

		const options = {
			method: 'GET',
			headers: {
				'x-rapidapi-host': 'judge0-ce.p.rapidapi.com'
			}
		};

		try {
			const response = await fetch(url, options);
			const result = await response.json();
			return result;
		} catch (error) {
			console.error('Error fetching submission output:', error);
			return null;
		}
	}


</script>

<h1 class="absolute left-1/2 top-3 text-4xl font-bold text-white">IDE</h1>
<div class="fixed inset-3 flex h-10 justify-end text-xl">
	<select
		class="monaco mr-10 rounded-md border-none px-5 text-lg text-white"
		on:change={handleChange}
	>
		<option value="py">Python</option>
		<option value="js">JavaScript</option>
		<option value="java">Java</option>
		<option value="c">C</option>
	</select>
	<button
		on:click={runCode}
		class="mr-6 size-10 text-green-500 transition-all delay-75 hover:scale-110 hover:text-green-300"
		><FaPlay /></button
	>
</div>

<main class="mr-3 grid h-screen grid-cols-[1fr_3fr] gap-3 pb-3 pt-16 text-white">
	<div class="monaco top-16 h-full w-full rounded-xl p-5">
		{#if !questionName}
			<div class="flex h-full w-full items-center justify-center">
				<QuestionLoader />
			</div>
		{:else}
			<div class="flex flex-col h-full w-full ">
				<h1 class="font-bold text-red-500">Question: {questionName}</h1>
				<h1 class="mt-4 h-full overflow-auto whitespace-pre-wrap text-sm">{question}</h1>
			</div>
		{/if}
	</div>
	<div class=" top-16 h-full w-full overflow-auto rounded-xl">
		<div class="monaco h-4/5 w-full rounded-xl p-5" >
			<div class="h-full flex-grow rounded-2xl" bind:this={editorElement} on:paste={preventPaste} ></div>
		
		</div>
		<div class="monaco col-span-2 mt-3 h-max w-full overflow-y-scroll rounded-xl p-5">
			<h1>Test Cases</h1>
			{#if !OutputResult}
			<h1 class="anton my-10 mt-4 items-center text-center text-2xl text-red-500">
				Run Program to Test
			</h1>
				{:else if OutputResult == 'wait'}
				<div class="my-10 -mt-10 flex h-full w-full flex-col items-center justify-center">
					<CodeRunLoader />
					<h1 class="">Loading...</h1>
				</div>
			{:else}
				<div class="grid h-full min-h-96 grid-cols-4">
					<div class="col-span-1 h-full">
						{#key testCases}
							{#each testCases as { label, fail }, index}
								<button
									on:click={() => (currentTest = index)}
									class={`${
										fail ? 'testFail' : 'testPass'
									} ${currentTest === index ? (fail ? 'bg-red-500' : 'bg-green-500') : ''}`}
								>
									Test Case: {testCases[index].case}
								</button>
							{/each}
						{/key}
					</div>
					<Output
						input={testCases[currentTest].in}
						answer={testCases[currentTest].out}
						output={testCases[currentTest].userOut}
					/>
				</div>
			{/if}
		</div>
	</div>
</main>

<style>
	@import url('https://fonts.googleapis.com/css2?family=Anton+SC&display=swap');
	.anton {
		font-family: 'Anton SC', serif;
		font-weight: 400;
		font-style: normal;
	}
	.monaco {
		background-color: #1e1e1e;
	}
	.testPass {
		@apply my-1 h-16 w-full rounded-xl border border-green-500 font-bold text-white hover:bg-green-500;
	}
	.testFail {
		@apply my-1 h-16 w-full rounded-xl border border-red-500 font-bold text-white hover:bg-red-500;
	}
	body{
		scrollbar-width: 40px;
	}
</style>
