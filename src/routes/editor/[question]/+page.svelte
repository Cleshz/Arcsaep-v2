<script lang="ts">
	// @ts-nocheck
	import FaPlay from 'svelte-icons/fa/FaPlay.svelte';
	import { onDestroy, onMount } from 'svelte';
	import * as monaco from 'monaco-editor';
	import { currentUser, pb } from '$lib/pocketbase';
	import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
	import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';
	import cssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker';
	import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker';
	import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';

	import { code as jsCode } from '$lib/languages/js_code';
	import { code as pyCode } from '$lib/languages/py_code';
	import { code as javaCode } from '$lib/languages/java_code';
	import { code as cCode } from '$lib/languages/c_code';
	import { code as cSCode } from '$lib/languages/cS_code'
	import Output from '../Output.svelte';
	import QuestionLoader from '$lib/Loaders/QuestionLoader.svelte';
	import CodeRunLoader from '$lib/Loaders/CodeRunLoader.svelte';
	import SubmissionSuccess from '$lib/Modal/SubmissionSuccess.svelte';
	import { fade } from 'svelte/transition';
	import { Modals, closeModal } from 'svelte-modals';
	import { openModal } from 'svelte-modals';
	import Timer from '../timer.svelte';

	//lmaoxD

	export let data;
	let OutputResult: string;
	let lang: number = 100;
	let currentTest: number = 0;
	let question: string;
	let questionName: string;
	let success: number = 0;
	let difficulty: number = 0;
	const baseValue: number = 250;
	let submitButtonToggled: boolean = false;

	let editorElement: HTMLDivElement;
	let editor: monaco.editor.IStandaloneCodeEditor;
	let model: monaco.editor.ITextModel;

	let testCases: any[] = [];

	let showDialog = false;
	let isNavigatingAway = false;

	function handleChange(event: any) {
		const { value } = event.target;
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
		difficulty = record.difficulty === "easy" ? 1 :
            record.difficulty === "medium" ? 2 :
            record.difficulty === "hard" ? 3 :
            record.difficulty === "difficulty" ? 4 : difficulty;
		console.log(difficulty);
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
			fontSize: 18
		});

		// Disable pasting using key event detection
		editor.onKeyDown((event) => {
			const { keyCode, ctrlKey, metaKey } = event;
			// Check for common paste shortcuts (Ctrl+V / Cmd+V)
			if ((keyCode === 33 || keyCode === 52) && (metaKey || ctrlKey)) {
				event.preventDefault();
				console.log('Pasting is disabled');
			}
		});

		loadCode(pyCode, 'python', 71);
		getQuestion();

		document.addEventListener('keydown', (event) => {
        if (event.ctrlKey && event.key === 's') {
            event.preventDefault();
            runCode();
        }
    });

		// Clear reload flag on initial load (not on reload)
    if (!performance.navigation || performance.navigation.type !== performance.navigation.TYPE_RELOAD) {
      sessionStorage.removeItem('reloadTriggered');
    }

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (isNavigatingAway) return; // Skip alert on navigation away

      event.preventDefault();
      event.returnValue = ''; // Trigger browser reload alert
      sessionStorage.setItem('reloadTriggered', 'true');
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    // Show dialog only on reload, not after a redirect or regular navigation
    if (sessionStorage.getItem('reloadTriggered') === 'true' && performance.navigation.type === performance.navigation.TYPE_RELOAD) {
      sessionStorage.removeItem('reloadTriggered');
      showDialog = true;
    }

    onDestroy(() => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    });
	

	});

	onDestroy(() => {
		monaco?.editor.getModels().forEach((model) => model.dispose());
		editor?.dispose();
	});

	function confirmNavigation() {
    showDialog = false;
	sessionStorage.removeItem('reloadTriggered');
	isNavigatingAway = true;
    window.location.href = '/challenges'; // Change this to your desired URL
	
  }

  function cancelNavigation() {
    showDialog = false;
  }

	async function runBatch(submissions: any) {
		success = 0;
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

			let tokens = result.map((element) => element.token);

			let allDone = false;
			let submissionResult;

			while (!allDone) {
				try {
					submissionResult = await getOutput(tokens);
					allDone = submissionResult.submissions.every(
						(sub) => sub.status.id !== 1 && sub.status.id !== 2
					);
				} catch (error) {
					console.error('Error fetching output:', error);
				}
			}

			if (submissionResult) {
				let k = 0;
				submissionResult.submissions.forEach((element) => {
					console.log(element);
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
				console.log(success);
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

	async function submitOutput() {
		if (success == 6) {
			submitButtonToggled = true;
			const userData = {
				user: $currentUser.id,
				attempted: data.question
			};
			console.log(userData);

			await pb.collection('history').create(userData);
			const record = await pb.collection('data').getFirstListItem(`user = "${$currentUser.id}"`);
			let score = record['score'];
			let token = record['token'];
			let dataId = record.id;
			console.log(dataId);

			//FIX THIS
			const newData = {
				user: $currentUser.id,
				score: score + difficulty * baseValue,
				token: token + (difficulty * baseValue) / 25
			};

			const newrecord = await pb.collection('data').update(dataId, newData);
			console.log('Score Updated Successfully!');
			openModal(SubmissionSuccess, {
				title: 'Submission Successful!',
				message: 'Your answer has been submitted successfully.'
			});
		}
	}
</script>
<div class="">
	{#if difficulty!=0}
	<div class="absolute p-2 right-64 mr-4">
		<Timer countdownTime={difficulty*60}/>
	</div>
	{/if}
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
		<option value="c#">C#</option>
	</select>
	<button
		on:click={runCode}
		class="mr-6 size-10 text-green-500 transition-all delay-75 hover:scale-110 hover:text-green-300"
		><FaPlay /></button
	>
</div>
{#if showDialog}
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
      <h2 class="text-xl font-semibold mb-4">Confirm Navigation</h2>
      <p class="mb-6">Your data will be lost. Do you want to continue?</p>
      <div class="flex justify-end space-x-4">
        <button 
          on:click={confirmNavigation} 
          class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">
          OK
        </button>
      </div>
    </div>
  </div>
{/if}
<main class="mr-3 grid h-screen grid-cols-[1fr_3fr] gap-3 pb-3 pt-16 text-white">
	<div class="monaco top-16 h-full w-full rounded-xl p-5">
		{#if !questionName}
			<div class="flex h-full w-full items-center justify-center">
				<QuestionLoader />
			</div>
		{:else}
			<div class="flex h-full w-full flex-col">
				<h1 class="font-bold text-red-500">Question: {questionName}</h1>
				<h1 class="mt-4 h-full overflow-auto whitespace-pre-wrap text-sm">{question}</h1>
			</div>
		{/if}
	</div>
	<div class=" top-16 h-full w-full overflow-auto rounded-xl">
		<div class="monaco h-4/5 w-full rounded-xl p-5">
			<div
				class="h-full flex-grow rounded-2xl"
				bind:this={editorElement}
				on:paste={preventPaste}
			></div>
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
				{#if !submitButtonToggled}
					<button
						class={`my-2 h-16 w-full rounded-xl font-bold text-white ${success == 6 ? 'bg-green-600 hover:bg-green-500' : 'hidden'} `}
						on:click={submitOutput}>Submit</button
					>
				{/if}
			{/if}
		</div>
	</div>
</main>
</div>
<Modals></Modals>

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
	body {
		scrollbar-width: 40px;
	}
</style>
