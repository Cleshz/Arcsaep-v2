<script lang="ts">
	import { pb } from '$lib/pocketbase';
	import { onMount } from 'svelte';

	type TestCase = { input: string; output: string };
	type QuestionRecord = {
		id: string;
		name: string;
		problem: string;
		difficulty: string;
		testCase: { case?: string; in: string; out: string }[];
		created?: string;
	};

	const difficulties = [
		{ label: 'Easy', value: 'easy', points: '+250' },
		{ label: 'Medium', value: 'medium', points: '+500' },
		{ label: 'Hard', value: 'hard', points: '+750' },
		{ label: 'Very Hard', value: 'difficult', points: '+1000' }
	] as const;

	let questionName = '';
	let questionText = '';
	let selectedDifficulty: (typeof difficulties)[number]['value'] = 'medium';
	let testCases: TestCase[] = [{ input: '', output: '' }, { input: '', output: '' }];
	let records: QuestionRecord[] = [];
	let searchQuery = '';
	let filterDifficulty = 'all';
	let expandedId: string | null = null;
	let submitting = false;
	let loading = true;
	let statusMessage = '';
	let statusError = false;

	function difficultyBadge(diff: string): string {
		if (diff === 'easy') return 'badge-easy';
		if (diff === 'medium') return 'badge-medium';
		if (diff === 'hard') return 'badge-hard';
		if (diff === 'difficult') return 'badge-difficult';
		return 'badge-default';
	}

	function addTestCase() {
		testCases = [...testCases, { input: '', output: '' }];
	}

	function removeTestCase(index: number) {
		if (testCases.length <= 1) return;
		testCases = testCases.filter((_, i) => i !== index);
	}

	function resetForm() {
		questionName = '';
		questionText = '';
		selectedDifficulty = 'medium';
		testCases = [{ input: '', output: '' }, { input: '', output: '' }];
	}

	function showStatus(message: string, isError = false) {
		statusMessage = message;
		statusError = isError;
		setTimeout(() => {
			statusMessage = '';
		}, 4000);
	}

	async function submitQuestion() {
		if (!questionName.trim() || !questionText.trim()) {
			showStatus('Enter a title and problem description.', true);
			return;
		}

		const formattedTestCases = testCases
			.filter((tc) => tc.input.trim() !== '' && tc.output.trim() !== '')
			.map((tc, index) => ({
				case: String(index + 1),
				in: tc.input.trim(),
				out: tc.output.trim()
			}));

		if (formattedTestCases.length === 0) {
			showStatus('Add at least one test case with input and output.', true);
			return;
		}

		submitting = true;
		try {
			await pb.collection('questions').create({
				name: questionName.trim(),
				problem: questionText.trim(),
				testCase: formattedTestCases,
				difficulty: selectedDifficulty
			});
			showStatus('Question published successfully.');
			resetForm();
			await fetchRecords();
		} catch (err: unknown) {
			console.error('Error submitting question:', err);
			showStatus(
				err instanceof Error ? err.message : 'Could not save question. Try again.',
				true
			);
		} finally {
			submitting = false;
		}
	}

	async function deleteQuestion(id: string, name: string) {
		if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
		try {
			await pb.collection('questions').delete(id);
			if (expandedId === id) expandedId = null;
			showStatus('Question removed.');
			await fetchRecords();
		} catch (err) {
			console.error('Error deleting question:', err);
			showStatus('Could not delete this question.', true);
		}
	}

	async function fetchRecords() {
		try {
			records = (await pb.collection('questions').getFullList({
				sort: '-created'
			})) as QuestionRecord[];
		} catch (err) {
			console.error('Error fetching questions:', err);
		}
	}

	onMount(async () => {
		await fetchRecords();
		loading = false;
	});

	$: filteredRecords = records.filter((record) => {
		const q = searchQuery.trim().toLowerCase();
		const matchesSearch =
			!q ||
			record.name.toLowerCase().includes(q) ||
			record.problem.toLowerCase().includes(q);
		const matchesDifficulty =
			filterDifficulty === 'all' || record.difficulty === filterDifficulty;
		return matchesSearch && matchesDifficulty;
	});

	$: countsByDifficulty = difficulties.map((d) => ({
		...d,
		count: records.filter((r) => r.difficulty === d.value).length
	}));
</script>

<div class="questions-panel grid gap-8 lg:grid-cols-5">
	<!-- Create form -->
	<div class="lg:col-span-2">
		<div class="panel-card sticky top-6">
			<h2 class="panel-title">New question</h2>
			<p class="panel-desc">Add a coding challenge with judge test cases.</p>

			{#if statusMessage}
				<p
					class="mt-4 rounded-lg border px-3 py-2 text-sm {statusError
						? 'border-red-500/40 bg-red-500/10 text-red-200'
						: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'}"
					role="status"
				>
					{statusMessage}
				</p>
			{/if}

			<label class="field-label mt-5" for="q-difficulty">Difficulty</label>
			<select id="q-difficulty" bind:value={selectedDifficulty} class="field-input">
				{#each difficulties as d}
					<option value={d.value}>{d.label} ({d.points} pts)</option>
				{/each}
			</select>

			<label class="field-label" for="q-name">Title</label>
			<input
				id="q-name"
				type="text"
				class="field-input"
				placeholder="e.g. Two Sum"
				bind:value={questionName}
			/>

			<label class="field-label" for="q-problem">Problem statement</label>
			<textarea
				id="q-problem"
				class="field-input min-h-[140px] resize-y font-mono text-sm leading-relaxed"
				placeholder="Describe the task, constraints, and examples…"
				bind:value={questionText}
			></textarea>

			<div class="mt-6 flex items-center justify-between">
				<h3 class="text-sm font-semibold text-white">Test cases</h3>
				<button type="button" class="btn-ghost text-xs" on:click={addTestCase}>+ Add case</button>
			</div>

			<div class="mt-2 space-y-2">
				{#each testCases as _, index}
					<div class="rounded-xl border border-white/10 bg-black/30 p-3">
						<div class="mb-2 flex items-center justify-between">
							<span class="text-xs font-medium text-zinc-500">Case {index + 1}</span>
							{#if testCases.length > 1}
								<button
									type="button"
									class="text-xs text-zinc-500 hover:text-red-400"
									on:click={() => removeTestCase(index)}
								>
									Remove
								</button>
							{/if}
						</div>
						<input
							type="text"
							class="field-input mb-2 text-sm"
							placeholder="Input"
							bind:value={testCases[index].input}
						/>
						<input
							type="text"
							class="field-input text-sm"
							placeholder="Expected output"
							bind:value={testCases[index].output}
						/>
					</div>
				{/each}
			</div>

			<button
				type="button"
				class="btn-primary mt-6 w-full"
				disabled={submitting}
				on:click={submitQuestion}
			>
				{submitting ? 'Publishing…' : 'Publish question'}
			</button>
		</div>
	</div>

	<!-- Question bank -->
	<div class="lg:col-span-3">
		<div class="panel-card">
			<div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
				<div>
					<h2 class="panel-title">Question bank</h2>
					<p class="panel-desc">
						{records.length} total · {filteredRecords.length} shown
					</p>
				</div>
				<div class="flex flex-wrap gap-2">
					<select bind:value={filterDifficulty} class="field-input w-auto min-w-[8rem] py-2">
						<option value="all">All difficulties</option>
						{#each difficulties as d}
							<option value={d.value}>{d.label}</option>
						{/each}
					</select>
					<input
						type="search"
						class="field-input min-w-[12rem] flex-1 py-2"
						placeholder="Search title or text…"
						bind:value={searchQuery}
					/>
				</div>
			</div>

			<div class="mt-4 flex flex-wrap gap-2">
				{#each countsByDifficulty as d}
					<span class="rounded-lg border border-white/10 bg-black/20 px-2.5 py-1 text-xs text-zinc-400">
						{d.label}: <span class="font-medium text-zinc-200">{d.count}</span>
					</span>
				{/each}
			</div>

			{#if loading}
				<p class="py-12 text-center text-sm text-zinc-500">Loading questions…</p>
			{:else if filteredRecords.length === 0}
				<p class="py-12 text-center text-sm text-zinc-500">
					{records.length === 0
						? 'No questions yet. Create one on the left.'
						: 'No questions match your filters.'}
				</p>
			{:else}
				<ul class="mt-4 max-h-[calc(100vh-14rem)] space-y-2 overflow-y-auto pr-1">
					{#each filteredRecords as record}
						<li class="rounded-xl border border-white/10 bg-zinc-950/60">
							<button
								type="button"
								class="flex w-full items-start gap-3 p-4 text-left transition hover:bg-white/[0.03]"
								on:click={() =>
									(expandedId = expandedId === record.id ? null : record.id)}
							>
								<span
									class="mt-0.5 shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold uppercase {difficultyBadge(
										record.difficulty
									)}"
								>
									{record.difficulty}
								</span>
								<div class="min-w-0 flex-1">
									<p class="font-semibold text-white">{record.name}</p>
									<p class="mt-0.5 line-clamp-2 text-sm text-zinc-500">
										{record.problem}
									</p>
								</div>
								<span class="shrink-0 text-xs text-zinc-600">
									{record.testCase?.length ?? 0} cases
								</span>
							</button>

							{#if expandedId === record.id}
								<div class="border-t border-white/10 px-4 pb-4 pt-3">
									<pre
										class="max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-black/40 p-3 font-mono text-xs leading-relaxed text-zinc-300">{record.problem}</pre>

									<h4 class="mt-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
										Test cases
									</h4>
									<ul class="mt-2 space-y-2">
										{#each record.testCase ?? [] as tc, i}
											<li
												class="rounded-lg border border-white/5 bg-black/30 px-3 py-2 font-mono text-xs text-zinc-400"
											>
												<span class="text-zinc-600">#{i + 1}</span>
												<span class="text-zinc-500"> in:</span>
												{tc.in}
												<span class="text-zinc-500"> → out:</span>
												{tc.out}
											</li>
										{/each}
									</ul>

									<div class="mt-4 flex flex-wrap gap-2">
										<a
											href="/editor/{record.id}"
											class="btn-ghost text-sm"
											target="_blank"
											rel="noopener noreferrer"
										>
											Open in editor
										</a>
										<button
											type="button"
											class="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-sm text-red-300 transition hover:bg-red-500/20"
											on:click={() => deleteQuestion(record.id, record.name)}
										>
											Delete
										</button>
									</div>
								</div>
							{/if}
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</div>
</div>

<style>
	.panel-card {
		@apply rounded-2xl border border-white/10 bg-zinc-900/50 p-5 backdrop-blur-md;
	}

	.panel-title {
		@apply text-lg font-semibold text-white;
	}

	.panel-desc {
		@apply mt-1 text-sm text-zinc-500;
	}

	.field-label {
		@apply mt-4 block text-xs font-medium uppercase tracking-wider text-zinc-500;
	}

	.field-input {
		@apply mt-1.5 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-fuchsia-500/50 focus:ring-1 focus:ring-fuchsia-500/30;
	}

	.btn-primary {
		@apply rounded-xl bg-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-50;
	}

	.btn-ghost {
		@apply rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-zinc-300 transition hover:border-white/20 hover:bg-white/10 hover:text-white;
	}

	.badge-easy {
		@apply bg-emerald-500/15 text-emerald-300;
	}
	.badge-medium {
		@apply bg-sky-500/15 text-sky-300;
	}
	.badge-hard {
		@apply bg-amber-500/15 text-amber-300;
	}
	.badge-difficult {
		@apply bg-red-500/15 text-red-300;
	}
	.badge-default {
		@apply bg-zinc-500/15 text-zinc-400;
	}
</style>
