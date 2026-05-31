<script lang="ts">
	// @ts-nocheck
	import FaPlay from 'svelte-icons/fa/FaPlay.svelte';
	import FaPencilRuler from 'svelte-icons/fa/FaPencilRuler.svelte';
	import FaCogs from 'svelte-icons/fa/FaCogs.svelte';
	import GiSpellBook from 'svelte-icons/gi/GiSpellBook.svelte';
	import { onDestroy, onMount } from 'svelte';
	import * as monaco from 'monaco-editor';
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
	import CodeRunLoader from '$lib/Loaders/CodeRunLoader.svelte';

	let OutputResult: string;
	let lang: number = 100;

	let editorElement: HTMLDivElement;
	let editor: monaco.editor.IStandaloneCodeEditor;
	let model: monaco.editor.ITextModel;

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
			theme: 'vs-dark',
			fontSize: 18
		});

		loadCode(pyCode, 'python', 71);

		document.addEventListener('keydown', (event) => {
        if (event.ctrlKey && event.key === 's') {
            event.preventDefault();
            runCode();
        }
    });
	});

	onDestroy(() => {
		monaco?.editor.getModels().forEach((model) => model.dispose());
		editor?.dispose();
	});

	async function runCode() {
		OutputResult = 'wait';
		const url = 'http://ec2-13-201-97-68.ap-south-1.compute.amazonaws.com:2358/submissions?base64_encoded=true&wait=false&fields=*';
		const options = {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				// 'x-rapidapi-key': apiKey,
				'x-rapidapi-host': 'judge0-ce.p.rapidapi.com'
			},
			body: JSON.stringify({
				language_id: lang,
				source_code: btoa(editor.getValue()),
				// stdin: btoa(customInput)
			})
		};
		try {
			const response = await fetch(url, options);
			const result = await response.json();
			const tokenId = result['token'];
			let statusCode = 1;
			let submissionResult;
			while (statusCode == 1 || statusCode == 2) {
				try {
					submissionResult = await getOutput(tokenId);
					statusCode = submissionResult.status.id;
				} catch (error) {
					console.log('Error in statuscode');
				}
			}
			if (submissionResult) {
				console.log(submissionResult);
				if (submissionResult.stdout != null) {
					OutputResult = atob(submissionResult.stdout);
					console.log(OutputResult);
				} else {
					OutputResult = atob(submissionResult.compile_output || submissionResult.stderr);
				}
			}
		} catch (error) {
			console.error(error);
		}
	}

	async function getOutput(tokenId: string) {
		const url = `http://ec2-13-201-97-68.ap-south-1.compute.amazonaws.com:2358/submissions/${tokenId}?base64_encoded=true&fields=*`;
		const options = {
			method: 'GET',
			headers: {
				// 'x-rapidapi-key': apiKey,
				'x-rapidapi-host': 'judge0-ce.p.rapidapi.com'
			}
		};

		try {
			const response = await fetch(url, options);
			const result = await response.json();
			return result;
		} catch (error) {
			console.error({ error });
		}
	}
</script>

<h1 class="absolute left-1/2 top-3 text-4xl font-bold text-white">IDE</h1>
<div class="fixed inset-3 flex h-10 justify-end text-xl">
	<select
		class="monaco mr-10 appearance-none rounded-md border-none px-5 text-lg text-white"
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

<main class="mr-3 grid h-screen grid-cols-[1fr_3fr] gap-3 pb-3 pt-16 text-white">
	<div class=" top-16 h-full w-full">
		<div class="monaco h-full rounded-xl p-5">
			<h1 class="text-center font-extrabold text-red-500">Playground</h1>
			<div class="grid grid-rows-3 h-full w-full flex-col items-center justify-center space-y-5 py-5">
				<div class="flex w-full items-center justify-center rounded-xl px-10">
					<div style="color: #ea3049;" class="flex items-center h-40">
						<FaPencilRuler />
					</div>
					<h1 class="anton ml-5 text-center text-4xl">Create</h1>
				</div>
				<div class="flex w-full items-center justify-center rounded-xl px-10 ">
					<h1 class="anton mr-5 text-center text-4xl">TEST</h1>
					<div style="color: #4c89b3;" class="flex items-center h-40">
						<FaCogs />
					</div>
				</div>
				<div class="flex w-full items-center justify-center rounded-xl px-10">
					<div style="color: #ffe106;" class="flex items-center h-40">
						<GiSpellBook />
					</div>
					<h1 class="anton ml-5 text-center text-4xl">Learn</h1>
				</div>
			</div>
		</div>
		<!-- <div class="monaco mt-3 h-max w-full overflow-y-scroll rounded-xl p-5">
			<h1 class="">Custom Input</h1>
			<textarea
				bind:value={customInput}
				class="mt-4 w-full resize-none items-center bg-transparent text-2xl outline-none"
			></textarea>
		</div> -->

		<!-- <div class="flex w-full items-center justify-center rounded-xl px-10 ">
				<h1 class="anton mr-5 text-center text-4xl">TEST</h1>
				<div style="color: #4c89b3;" class="flex items-center">
					<FaCogs />
				</div>
			</div>
			<div class="flex w-full items-center justify-center rounded-xl px-10 ">
				<div style="color: #ffe106;" class="flex items-center">
					<GiSpellBook />
				</div>
				<h1 class="anton ml-5 text-center text-4xl">Learn</h1>
			</div> -->
	</div>
	<div class=" top-16 h-full w-full overflow-auto rounded-xl">
		<div class="monaco h-4/5 w-full rounded-xl p-5">
			<div class="h-full flex-grow rounded-2xl" bind:this={editorElement}></div>
		</div>
		<div class="monaco col-span-2 mt-3 h-max w-full overflow-y-scroll rounded-xl p-5">
			<h1 class="">Output</h1>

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
				<h1 class="my-8 h-full overflow-hidden whitespace-pre-wrap">{OutputResult}</h1>
			{/if}
		</div>
	</div>
</main>

<style>
	@import url('https://fonts.googleapis.com/css2?family=Anton+SC&display=swap');
	.monaco {
		background-color: #1e1e1e;
	}
	.anton {
		font-family: 'Anton SC', serif;
		font-weight: 400;
		font-style: normal;
	}
</style>
