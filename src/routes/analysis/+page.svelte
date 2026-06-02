<script lang="ts">
	import { Pie, Bar } from 'svelte-chartjs';
	import { Chart, registerables } from 'chart.js';
	import { onMount } from 'svelte';
	import { pb } from '$lib/pocketbase';
	import SimpleLoader from '$lib/Loaders/SimpleLoader.svelte';
	import { BATCH_OPTIONS, type BatchFilter } from '$lib/analysis/batches';
	import QuesImpUpd from './QuesImpUpd/QuesImpUpd.svelte';

	Chart.register(...registerables);

	type Tab = 'overview' | 'questions';

	type LeaderRow = {
		username: string;
		score: number;
		token: number;
		batch: string;
		solves: number;
	};

	type QuestionStat = {
		id: string;
		name: string;
		difficulty: string;
		solves: number;
	};

	let activeTab: Tab = 'overview';
	let loading = true;
	let error: string | null = null;

	let activeChart = 0;
	let chartMetric: 'Students' | 'Score' | 'Tokens' = 'Students';
	let batchFilter: BatchFilter = 'ALL';
	let leaderboardSearch = '';

	let totalStudents = 0;
	let activeStudents = 0;
	let totalSolves = 0;
	let questionCount = 0;
	let avgScore = 0;
	let avgToken = 0;

	let fullLeaderboard: LeaderRow[] = [];
	let questionStats: QuestionStat[] = [];

	const chartColors = [
		'#C8102E',
		'#5B2A6F',
		'#1D7A1F',
		'#003D79',
		'#004D40',
		'#FF6F00',
		'#4A4A4A',
		'#4A5D23',
		'#6D3F50',
		'#2F4F4F',
		'#800020',
		'#3F51B5',
		'#36454F',
		'#5C2A77'
	];

	function emptyPieDataset(label: string) {
		return {
			labels: [] as string[],
			datasets: [
				{
					label,
					data: [] as number[],
					backgroundColor: chartColors,
					hoverBackgroundColor: chartColors
				}
			]
		};
	}

	let batchData = emptyPieDataset('Students by batch');
	let scoreData = emptyPieDataset('Score by batch');
	let tokenData = emptyPieDataset('Tokens by batch');

	let batchAvgData = {
		labels: [] as string[],
		datasets: [
			{
				label: 'Average score',
				data: [] as number[],
				backgroundColor: 'rgba(192, 16, 46, 0.75)',
				borderRadius: 6
			}
		]
	};

	function isAutoCancelledError(err: unknown): boolean {
		return (
			err instanceof Error &&
			err.message.toLowerCase().includes('autocancel')
		);
	}

	const pieOptions = {
		responsive: true,
		maintainAspectRatio: false,
		plugins: {
			legend: { display: false },
			tooltip: {
				callbacks: {
					label: (ctx: { raw: unknown }) => `Total ${chartMetric}: ${ctx.raw}`
				}
			}
		}
	};

	const barOptions = {
		responsive: true,
		maintainAspectRatio: false,
		plugins: {
			legend: { display: false }
		},
		scales: {
			x: {
				ticks: { color: '#a1a1aa', maxRotation: 45, minRotation: 25, font: { size: 10 } },
				grid: { color: 'rgba(255,255,255,0.06)' }
			},
			y: {
				ticks: { color: '#a1a1aa' },
				grid: { color: 'rgba(255,255,255,0.06)' },
				beginAtZero: true
			}
		}
	};

	function setChart(index: number, metric: typeof chartMetric) {
		activeChart = index;
		chartMetric = metric;
	}

	function medalClass(index: number): string {
		if (index === 0) return 'text-amber-400';
		if (index === 1) return 'text-zinc-300';
		if (index === 2) return 'text-amber-700';
		return 'text-zinc-600';
	}

	function difficultyLabel(diff: string): string {
		if (diff === 'easy') return 'Easy';
		if (diff === 'medium') return 'Medium';
		if (diff === 'hard') return 'Hard';
		if (diff === 'difficult') return 'Very Hard';
		return diff;
	}

	$: filteredLeaderboard = fullLeaderboard
		.filter((row) => batchFilter === 'ALL' || row.batch === batchFilter)
		.filter((row) => {
			const q = leaderboardSearch.trim().toLowerCase();
			if (!q) return true;
			return row.username.toLowerCase().includes(q) || row.batch.toLowerCase().includes(q);
		});

	$: topQuestionStats = [...questionStats].sort((a, b) => b.solves - a.solves).slice(0, 8);

	onMount(async () => {
		try {
			const [userRows, historyRows, questions] = await Promise.all([
				pb.collection('data').getFullList({
					sort: '-score',
					expand: 'user',
					requestKey: 'analysis-data'
				}),
				pb.collection('history').getFullList({
					requestKey: 'analysis-history'
				}),
				pb.collection('questions').getFullList({
					fields: 'id,name,difficulty',
					requestKey: 'analysis-questions'
				})
			]);

			const solvesByUser: Record<string, number> = {};
			const solvesByQuestion: Record<string, number> = {};

			for (const entry of historyRows) {
				const uid = entry.user as string;
				const qid = entry.attempted as string;
				solvesByUser[uid] = (solvesByUser[uid] ?? 0) + 1;
				solvesByQuestion[qid] = (solvesByQuestion[qid] ?? 0) + 1;
			}

			totalStudents = userRows.length;
			totalSolves = historyRows.length;
			questionCount = questions.length;

			const scores = userRows.map((r) => (r.score as number) ?? 0);
			const tokens = userRows.map((r) => (r.token as number) ?? 0);
			avgScore = totalStudents
				? Math.round(scores.reduce((a, b) => a + b, 0) / totalStudents)
				: 0;
			avgToken = totalStudents
				? Math.round((tokens.reduce((a, b) => a + b, 0) / totalStudents) * 10) / 10
				: 0;
			activeStudents = userRows.filter((r) => ((r.score as number) ?? 0) > 0).length;

			fullLeaderboard = userRows.map((row: Record<string, unknown>) => {
				const expand = row.expand as {
					user?: { username?: string; batch?: string; id?: string };
				};
				const uid = (expand?.user?.id ?? row.user) as string;
				return {
					username: expand?.user?.username ?? 'Unknown',
					score: (row.score as number) ?? 0,
					token: (row.token as number) ?? 0,
					batch: expand?.user?.batch ?? '—',
					solves: solvesByUser[uid] ?? 0
				};
			});

			const batchCounts: Record<string, number> = {};
			const scoreByBatch: Record<string, number> = {};
			const tokenByBatch: Record<string, number> = {};
			const scoreSumByBatch: Record<string, number> = {};
			const countByBatch: Record<string, number> = {};

			for (const row of userRows) {
				const expand = row.expand as { user?: { batch?: string } };
				const batch = expand?.user?.batch;
				const score = (row.score as number) ?? 0;
				const token = (row.token as number) ?? 0;
				if (!batch) continue;

				batchCounts[batch] = (batchCounts[batch] ?? 0) + 1;
				scoreByBatch[batch] = (scoreByBatch[batch] ?? 0) + score;
				tokenByBatch[batch] = (tokenByBatch[batch] ?? 0) + token;
				scoreSumByBatch[batch] = (scoreSumByBatch[batch] ?? 0) + score;
				countByBatch[batch] = (countByBatch[batch] ?? 0) + 1;
			}

			const assignPie = (
				target: typeof batchData,
				source: Record<string, number>,
				label: string
			) => {
				target.labels = Object.keys(source);
				target.datasets[0].data = Object.values(source);
				target.datasets[0].label = label;
			};

			assignPie(batchData, batchCounts, 'Students');
			assignPie(scoreData, scoreByBatch, 'Score');
			assignPie(tokenData, tokenByBatch, 'Tokens');

			const avgLabels = Object.keys(scoreSumByBatch);
			batchAvgData = {
				labels: avgLabels,
				datasets: [
					{
						label: 'Average score',
						data: avgLabels.map((b) =>
							Math.round(scoreSumByBatch[b] / countByBatch[b])
						),
						backgroundColor: 'rgba(192, 16, 46, 0.75)',
						borderRadius: 6
					}
				]
			};

			const questionMap = new Map(
				questions.map((q) => [q.id, { name: q.name as string, difficulty: q.difficulty as string }])
			);

			questionStats = [...questionMap.entries()]
				.map(([id, meta]) => ({
					id,
					name: meta.name,
					difficulty: meta.difficulty,
					solves: solvesByQuestion[id] ?? 0
				}))
				.sort((a, b) => b.solves - a.solves);
		} catch (err: unknown) {
			if (isAutoCancelledError(err)) {
				error = null;
				return;
			}
			error = err instanceof Error ? err.message : 'Failed to load analytics';
		} finally {
			loading = false;
		}
	});
</script>

<div class="analysis-page relative min-h-screen overflow-x-hidden pb-16 text-white">
	<div
		class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(192,16,46,0.15),transparent)]"
		aria-hidden="true"
	></div>
	<div
		class="pointer-events-none absolute left-0 top-1/3 h-72 w-72 rounded-full bg-fuchsia-600/10 blur-3xl"
		aria-hidden="true"
	></div>

	<div class="relative mx-auto max-w-6xl px-6 pt-8">
		<header class="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
			<div>
				<p class="text-sm font-medium uppercase tracking-widest text-fuchsia-400/90">
					Instructor
				</p>
				<h1 class="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
					<span class="bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
						Analytics
					</span>
				</h1>
				<p class="mt-2 max-w-lg text-sm text-zinc-400">
					Track class performance, leaderboards by batch, and manage the question bank.
				</p>
			</div>

			<nav class="flex rounded-xl border border-white/10 bg-zinc-900/60 p-1" aria-label="Sections">
				<button
					type="button"
					class="tab-btn {activeTab === 'overview' ? 'tab-active' : ''}"
					on:click={() => (activeTab = 'overview')}
				>
					Overview
				</button>
				<button
					type="button"
					class="tab-btn {activeTab === 'questions' ? 'tab-active' : ''}"
					on:click={() => (activeTab = 'questions')}
				>
					Questions
				</button>
			</nav>
		</header>

		{#if loading}
			<div class="flex min-h-[50vh] items-center justify-center">
				<SimpleLoader />
			</div>
		{:else if error}
			<div
				class="rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-200"
				role="alert"
			>
				{error}
			</div>
		{:else if activeTab === 'overview'}
			<!-- Summary stats -->
			<div class="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
				<div class="stat-card">
					<p class="stat-label">Students</p>
					<p class="stat-value">{totalStudents}</p>
				</div>
				<div class="stat-card">
					<p class="stat-label">Active</p>
					<p class="stat-value">{activeStudents}</p>
					<p class="mt-0.5 text-xs text-zinc-600">score &gt; 0</p>
				</div>
				<div class="stat-card">
					<p class="stat-label">Avg score</p>
					<p class="stat-value">{avgScore}</p>
				</div>
				<div class="stat-card">
					<p class="stat-label">Avg tokens</p>
					<p class="stat-value">{avgToken}</p>
				</div>
				<div class="stat-card">
					<p class="stat-label">Total solves</p>
					<p class="stat-value">{totalSolves}</p>
				</div>
				<div class="stat-card">
					<p class="stat-label">Questions</p>
					<p class="stat-value">{questionCount}</p>
				</div>
			</div>

			<div class="grid gap-8 lg:grid-cols-5">
				<!-- Charts -->
				<div class="space-y-4 lg:col-span-2">
					<div class="rounded-2xl border border-white/10 bg-zinc-900/50 p-5 backdrop-blur-md">
						<h2 class="text-sm font-semibold uppercase tracking-wider text-zinc-500">
							Batch breakdown
						</h2>
						<div class="mt-3 flex flex-wrap gap-2">
							<button
								type="button"
								class="chart-tab {activeChart === 0 ? 'chart-tab-active' : ''}"
								on:click={() => setChart(0, 'Students')}
							>
								Students
							</button>
							<button
								type="button"
								class="chart-tab {activeChart === 1 ? 'chart-tab-active' : ''}"
								on:click={() => setChart(1, 'Score')}
							>
								Score
							</button>
							<button
								type="button"
								class="chart-tab {activeChart === 2 ? 'chart-tab-active' : ''}"
								on:click={() => setChart(2, 'Tokens')}
							>
								Tokens
							</button>
						</div>
						<div class="relative mx-auto mt-4 h-56 w-full max-w-xs">
							{#if activeChart === 0}
								<Pie data={batchData} options={pieOptions} />
							{:else if activeChart === 1}
								<Pie data={scoreData} options={pieOptions} />
							{:else}
								<Pie data={tokenData} options={pieOptions} />
							{/if}
						</div>
						{#if batchData.labels.length > 0}
							<ul class="mt-4 max-h-32 space-y-1 overflow-y-auto text-xs text-zinc-500">
								{#each batchData.labels as label, i}
									<li class="flex justify-between gap-2">
										<span class="truncate">{label}</span>
										<span class="shrink-0 tabular-nums text-zinc-400">
											{batchData.datasets[0].data[i]}
										</span>
									</li>
								{/each}
							</ul>
						{/if}
					</div>

					<div class="rounded-2xl border border-white/10 bg-zinc-900/50 p-5 backdrop-blur-md">
						<h2 class="text-sm font-semibold uppercase tracking-wider text-zinc-500">
							Avg score by batch
						</h2>
						<div class="relative mt-4 h-48">
							{#if batchAvgData.labels.length > 0}
								<Bar data={batchAvgData} options={barOptions} />
							{:else}
								<p class="py-8 text-center text-sm text-zinc-600">No batch data yet.</p>
							{/if}
						</div>
					</div>
				</div>

				<!-- Leaderboard -->
				<div class="lg:col-span-3">
					<div class="rounded-2xl border border-white/10 bg-zinc-900/50 p-5 backdrop-blur-md">
						<div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
							<div>
								<h2 class="text-lg font-semibold text-white">Leaderboard</h2>
								<p class="text-sm text-zinc-500">
									{filteredLeaderboard.length} student{filteredLeaderboard.length === 1
										? ''
										: 's'}
								</p>
							</div>
							<div class="flex flex-wrap gap-2">
								<select bind:value={batchFilter} class="filter-input">
									{#each BATCH_OPTIONS as value}
										<option {value}>{value === 'ALL' ? 'All batches' : value}</option>
									{/each}
								</select>
								<input
									type="search"
									class="filter-input min-w-[10rem]"
									placeholder="Search name or batch…"
									bind:value={leaderboardSearch}
								/>
							</div>
						</div>

						{#if filteredLeaderboard.length === 0}
							<p class="py-12 text-center text-sm text-zinc-500">No students match this filter.</p>
						{:else}
							<div class="mt-4 overflow-x-auto">
								<table class="w-full text-left text-sm">
									<thead>
										<tr class="border-b border-white/10 text-xs uppercase tracking-wider text-zinc-500">
											<th class="pb-2 pr-3 font-medium">#</th>
											<th class="pb-2 pr-3 font-medium">Student</th>
											<th class="hidden pb-2 pr-3 font-medium sm:table-cell">Batch</th>
											<th class="pb-2 pr-3 text-right font-medium">Score</th>
											<th class="pb-2 pr-3 text-right font-medium">Tokens</th>
											<th class="pb-2 text-right font-medium">Solves</th>
										</tr>
									</thead>
									<tbody>
										{#each filteredLeaderboard as row, index}
											<tr class="border-b border-white/5 transition hover:bg-white/[0.03]">
												<td class="py-2.5 pr-3 font-bold tabular-nums {medalClass(index)}">
													{index + 1}
												</td>
												<td class="max-w-[8rem] truncate py-2.5 pr-3 font-medium text-white sm:max-w-none">
													{row.username.replace(/_/g, ' ')}
												</td>
												<td class="hidden max-w-[10rem] truncate py-2.5 pr-3 text-zinc-500 sm:table-cell">
													{row.batch}
												</td>
												<td class="py-2.5 pr-3 text-right tabular-nums text-zinc-200">
													{row.score}
												</td>
												<td class="py-2.5 pr-3 text-right tabular-nums text-zinc-400">
													{row.token}
												</td>
												<td class="py-2.5 text-right tabular-nums text-fuchsia-300/90">
													{row.solves}
												</td>
											</tr>
										{/each}
									</tbody>
								</table>
							</div>
						{/if}
					</div>

					<!-- Question popularity -->
					<div class="mt-6 rounded-2xl border border-white/10 bg-zinc-900/50 p-5 backdrop-blur-md">
						<h2 class="text-lg font-semibold text-white">Question activity</h2>
						<p class="mt-1 text-sm text-zinc-500">
							Successful completions per challenge (from solve history).
						</p>

						{#if topQuestionStats.length === 0}
							<p class="py-8 text-center text-sm text-zinc-600">No solve data yet.</p>
						{:else}
							<ul class="mt-4 space-y-2">
								{#each topQuestionStats as q}
									<li
										class="flex items-center gap-3 rounded-xl border border-white/5 bg-black/20 px-3 py-2.5"
									>
										<div class="min-w-0 flex-1">
											<p class="truncate font-medium text-zinc-200">{q.name}</p>
											<p class="text-xs text-zinc-600">{difficultyLabel(q.difficulty)}</p>
										</div>
										<div class="flex shrink-0 items-center gap-3">
											<div class="w-24 overflow-hidden rounded-full bg-zinc-800 h-1.5">
												<div
													class="h-full rounded-full bg-fuchsia-500/80"
													style="width: {totalSolves
														? Math.max(4, (q.solves / totalSolves) * 100)
														: 0}%"
												></div>
											</div>
											<span class="w-8 text-right text-sm font-semibold tabular-nums text-white">
												{q.solves}
											</span>
										</div>
									</li>
								{/each}
							</ul>
							{#if questionStats.length > 8}
								<p class="mt-3 text-center text-xs text-zinc-600">
									Showing top 8 of {questionStats.length} questions.
								</p>
							{/if}
						{/if}
					</div>
				</div>
			</div>
		{:else}
			<QuesImpUpd />
		{/if}
	</div>
</div>

<style>
	.analysis-page :global(section) {
		height: auto;
		scroll-snap-align: none;
		scroll-snap-stop: normal;
	}

	.stat-card {
		@apply rounded-2xl border border-white/10 bg-zinc-900/50 px-4 py-4 backdrop-blur-md;
	}

	.stat-label {
		@apply text-xs font-medium uppercase tracking-wider text-zinc-500;
	}

	.stat-value {
		@apply mt-1 text-2xl font-bold tabular-nums text-white;
	}

	.tab-btn {
		@apply rounded-lg px-4 py-2 text-sm font-medium text-zinc-400 transition;
	}

	.tab-active {
		@apply bg-fuchsia-600/20 text-fuchsia-200 ring-1 ring-fuchsia-500/40;
	}

	.chart-tab {
		@apply rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-400 transition hover:border-white/20 hover:text-white;
	}

	.chart-tab-active {
		@apply border-fuchsia-500/40 bg-fuchsia-500/15 text-fuchsia-200;
	}

	.filter-input {
		@apply rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-white outline-none focus:border-fuchsia-500/50 focus:ring-1 focus:ring-fuchsia-500/30;
	}
</style>
