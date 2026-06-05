<script lang="ts">
	// @ts-nocheck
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
	import { runSubmission } from '$lib/submissions';
	import EditorToolbar from './EditorToolbar.svelte';

	let OutputResult: string;
	let lang: number = 100;
	let running = false;

	let editorElement: HTMLDivElement;
	let editor: monaco.editor.IStandaloneCodeEditor;
	let model: monaco.editor.ITextModel;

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
			theme: 'vs-dark',
			fontSize: 14,
			minimap: { enabled: true },
			padding: { top: 12, bottom: 12 },
			scrollBeyondLastLine: false
		});

		loadCode(pyCode, 'python', 71);

		const onKey = (event: KeyboardEvent) => {
			if (event.ctrlKey && event.key === 's') {
				event.preventDefault();
				runCode();
			}
		};
		document.addEventListener('keydown', onKey);
		return () => document.removeEventListener('keydown', onKey);
	});

	onDestroy(() => {
		monaco?.editor.getModels().forEach((m) => m.dispose());
		editor?.dispose();
	});

	async function runCode() {
		running = true;
		OutputResult = 'wait';
		try {
			const result = await runSubmission({
				sourceCode: editor.getValue(),
				language: lang
			});
			OutputResult = result.output || result.status || 'Done';
		} catch (error) {
			console.error(error);
			OutputResult = error instanceof Error ? error.message : 'Failed to run code.';
		} finally {
			running = false;
		}
	}
</script>

<div class="editor-shell flex h-screen max-h-screen flex-col overflow-hidden text-white">
	<EditorToolbar
		title="Playground"
		subtitle="Sandbox · Ctrl+S to run"
		{running}
		onRun={runCode}
		onLanguageChange={handleChange}
	/>

	<div class="grid min-h-0 flex-1 grid-cols-1 gap-3 p-3 lg:grid-cols-[280px_1fr]">
		<aside
			class="hidden flex-col justify-between rounded-xl border border-white/10 bg-zinc-900/50 p-4 backdrop-blur-md lg:flex"
		>
			<div>
				<p class="text-xs font-semibold uppercase tracking-wider text-red-400/90">Playground</p>
				<p class="mt-2 text-sm leading-relaxed text-zinc-400">
					Experiment with code in a sandbox. Pick a language, write your program, and run it against
					Judge0.
				</p>
				<ul class="mt-4 space-y-2 text-xs text-zinc-500">
					<li class="flex gap-2"><span class="text-red-500">▸</span> No stdin in playground mode</li>
					<li class="flex gap-2"><span class="text-red-500">▸</span> stdout / errors show below</li>
					<li class="flex gap-2"><span class="text-red-500">▸</span> <kbd class="kbd">Ctrl</kbd>+<kbd class="kbd">S</kbd> to run</li>
				</ul>
			</div>
			<a
				href="/challenges"
				class="mt-4 block rounded-lg border border-white/10 py-2 text-center text-xs font-medium text-zinc-400 transition hover:border-red-500/30 hover:text-white"
			>
				Solve challenges →
			</a>
		</aside>

		<div class="flex min-h-0 flex-col gap-3">
			<div
				class="min-h-0 flex-1 overflow-hidden rounded-xl border border-white/10 bg-[#1e1e1e] shadow-inner"
				bind:this={editorElement}
			></div>

			<div
				class="flex max-h-[38vh] min-h-[140px] shrink-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-zinc-900/50 backdrop-blur-md"
			>
				<div class="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-2">
					<span class="text-xs font-semibold uppercase tracking-wider text-zinc-500">Output</span>
					{#if OutputResult && OutputResult !== 'wait'}
						<button
							type="button"
							class="text-xs text-zinc-500 hover:text-white"
							on:click={() => (OutputResult = '')}
						>
							Clear
						</button>
					{/if}
				</div>
				<div class="min-h-0 flex-1 overflow-auto p-4">
					{#if !OutputResult}
						<p class="text-center text-sm text-zinc-500">Run your program to see output here.</p>
					{:else if OutputResult === 'wait'}
						<div class="flex flex-col items-center justify-center gap-3 py-6">
							<CodeRunLoader />
							<p class="text-sm text-zinc-400">Executing…</p>
						</div>
					{:else}
						<pre class="whitespace-pre-wrap font-mono text-sm leading-relaxed text-zinc-200">{OutputResult}</pre>
					{/if}
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	.editor-shell :global(.monaco-editor) {
		border-radius: 0.75rem;
	}

	.kbd {
		@apply rounded border border-white/10 bg-zinc-800 px-1 py-0.5 font-mono text-[10px] text-zinc-400;
	}
</style>
