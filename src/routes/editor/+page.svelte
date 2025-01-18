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
	import { code as tsCode } from '$lib/languages/ts_code';
	import { code as phpCode } from '$lib/languages/php_code';
	import { code as pyCode } from '$lib/languages/py_code';
	import { code as htmlCode } from '$lib/languages/html_code';

	let editorElement: HTMLDivElement;
	let editor: monaco.editor.IStandaloneCodeEditor;
	let model: monaco.editor.ITextModel;

	function loadCode(code: string, language: string) {
		model = monaco.editor.createModel(code, language);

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
			roundedSelection: true
		});

		loadCode(jsCode, 'javascript');
	});

	onDestroy(() => {
		monaco?.editor.getModels().forEach((model) => model.dispose());
		editor?.dispose();
	});
</script>

<!-- <div class="flex h-screen w-full flex-col"> -->
<!-- <div class="flex gap-x-1 p-1">
		<button class="w-fit border-2 p-1" on:click={() => loadCode(jsCode, 'javascript')}
			>JavaScript</button
		>
		<button class="w-fit border-2 p-1" on:click={() => loadCode(tsCode, 'typescript')}
			>TypeScript</button
		>
		<button class="w-fit border-2 p-1" on:click={() => loadCode(phpCode, 'php')}>PHP</button>
		<button class="w-fit border-2 p-1" on:click={() => loadCode(pyCode, 'python')}>Python</button>
		<button class="w-fit border-2 p-1" on:click={() => loadCode(htmlCode, 'html')}>HTML</button>
	</div> -->

<div class="fixed inset-0 flex justify-center text-2xl text-white">IDE</div>
<div class="fixed inset-3 flex h-10 justify-end text-xl">
	<select name="cars" class="mr-10 rounded-md px-5 text-lg monaco	text-white border-none">
		<option on:click={() => loadCode(jsCode, 'javascript')}>JavaScript</option>
		<option on:click={() => loadCode(phpCode, 'php')}>PHP</option>
		<option on:click={() => loadCode(pyCode, 'python')}>Python</option>
	</select>
	<button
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
	<div class="monaco col-span-2 row-span-2 h-full w-full rounded-xl p-5">Custom Output</div>
</main>

<!-- </div> -->

<style>
	.monaco {
		background-color: #1e1e1e;
	}
</style>
