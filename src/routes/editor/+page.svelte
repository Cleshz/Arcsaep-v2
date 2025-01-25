<!-- <script lang="ts">
</script>

<h1 class="fixed inset-0 z-10 flex justify-center text-2xl text-white">IDE</h1>
<main class="mr-3 grid h-screen grid-cols-3 grid-rows-6 gap-3 pb-3 pt-10 text-white">
	<div class="row-span-4 h-full w-full rounded-xl bg-zinc-900 p-5">Question</div>
	<div class="col-span-2 row-span-4 h-full w-full rounded-xl bg-zinc-900 p-5">
		<h1>Monaco Editor</h1>
		
	</div>
	<div class="row-span-2 h-full w-full rounded-xl bg-zinc-900 p-5">Custom Input</div>
	<div class="col-span-2 row-span-2 h-full w-full rounded-xl bg-zinc-900 p-5">Custom Output</div>
</main> -->
<script lang="ts">
	//@ts-ignore
	import FaPlay from 'svelte-icons/fa/FaPlay.svelte';
	import { onDestroy, onMount } from 'svelte';
	import * as monaco from 'monaco-editor';
	import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
	import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';
	import cssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker';
	import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker';
	import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';

	import { code as jsCode } from '$lib/languages/js_code';
	// import { code as tsCode } from '$lib/languages/ts_code';
	// import { code as phpCode } from '$lib/languages/php_code';
	// import { code as htmlCode } from '$lib/languages/html_code';
	import { code as pyCode } from '$lib/languages/py_code';
	import { code as javaCode } from '$lib/languages/java_code';
	import { code as cCode } from '$lib/languages/c_code';

	const apiKey = '75a7f6f6c7msh5ecc28e95c720d8p137ba6jsn0e7d490f9500';

	let OutputResult: string;
	let OutputError: string;
	let lang: number = 102;

	let editorElement: HTMLDivElement;
	let editor: monaco.editor.IStandaloneCodeEditor;
	let model: monaco.editor.ITextModel;

	function handleChange(event:any) {
		const { value } = event.target;
		if (value === 'js') loadCode(jsCode, 'javascript', 102);
		if (value === 'java') loadCode(javaCode, 'java', 91);
		if (value === 'c') loadCode(cCode, 'c', 50);
		if (value === 'py') loadCode(pyCode, 'python', 100);
	}

	function loadCode(code: string, language: string, id: number) {
		console.log(language, code);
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
			theme: 'vs-dark'
		});

		loadCode(jsCode, 'javascript', 102);
	});

	onDestroy(() => {
		monaco?.editor.getModels().forEach((model) => model.dispose());
		editor?.dispose();
	});

	// const languageMap = {
	// 	python: 100,
	// 	javascript: 102
	// };

	async function runCode() {
		const url =
			'https://judge0-ce.p.rapidapi.com/submissions?base64_encoded=true&wait=false&fields=*';
		const options = {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'x-rapidapi-key': apiKey,
				'x-rapidapi-host': 'judge0-ce.p.rapidapi.com'
			},
			body: JSON.stringify({
				language_id: lang,
				source_code: btoa(editor.getValue())
				// stdin: 'SnVkZ2Uw'
			})
		};
		try {
			const response = await fetch(url, options);
			const result = await response.json();
			const tokenId = result['token'];
			// console.log(token)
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
				OutputResult = atob(submissionResult.stdout);
				OutputError = atob(submissionResult.stderr);
			}
		} catch (error) {
			console.error(error);
		}
	}

	async function getOutput(tokenId: string) {
		const url = `https://judge0-ce.p.rapidapi.com/submissions/${tokenId}?base64_encoded=true&fields=*`;
		const options = {
			method: 'GET',
			headers: {
				'x-rapidapi-key': apiKey,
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

<div class="fixed inset-0 flex justify-center text-2xl text-white">IDE</div>
<div class="fixed inset-3 flex h-10 justify-end text-xl">
	<!-- <select
		bind:value={lang}
		on:change={() => console.log(lang)}
		class="monaco mr-10 rounded-md border-none px-5 text-lg text-white"
	> -->
		<!-- <option on:click={() => loadCode(jsCode, 'javascript', 102)}>JavaScript</option>
		<option on:click={() => loadCode(javaCode, 'java', 91)}>Java</option>
		<option on:click={() => loadCode(cCode, 'c', 50)}>C</option>
		<option on:click={() => loadCode(pyCode, 'python', 100)}>Python</option> -->
		<!-- <option value="jsCode,javascript, 102">JavaScript</option>
		<option value="javaCode,java,91">Java</option>
		<option value="cCode,C,50">Java</option> -->
		<!-- <option on:click={() => loadCode(phpCode, 'php', 43)}>PHP</option> -->
	<!-- </select> -->
	<select class="monaco mr-10 rounded-md border-none px-5 text-lg text-white" on:change={handleChange}>
		<option value="js">JavaScript</option>
		<option value="java">Java</option>
		<option value="c">C</option>
		<option value="py">Python</option>
	  </select>
	<button
		on:click={runCode}
		class="mr-6 size-10 text-green-500 transition-all delay-75 hover:scale-110 hover:text-green-300"
		><FaPlay /></button
	>
</div>

<main class="mr-3 grid h-screen grid-cols-3 grid-rows-6 gap-3 pb-3 pt-16 text-white">
	<div class="monaco row-span-4 h-full w-full rounded-xl p-5">Question</div>
	<div class="monaco col-span-2 row-span-4 h-full w-full rounded-xl p-5">
		<div class="h-full flex-grow rounded-2xl" bind:this={editorElement} />
	</div>
	<div class="monaco row-span-2 h-full w-full rounded-xl p-5">Custom Input</div>
	<div class="monaco col-span-2 row-span-2 h-full w-full overflow-y-scroll rounded-xl p-5">
		<h1>Output</h1>
		{#if OutputResult}
			<h1 class="mt-4 whitespace-pre-wrap">{OutputResult}</h1>
		{/if}
		<!-- {#if OutputError}
		<h1 class="mt-4">{OutputError}</h1>
		{/if} -->
	</div>
</main>

<!-- </div> -->

<style>
	.monaco {
		background-color: #1e1e1e;
	}
</style>
