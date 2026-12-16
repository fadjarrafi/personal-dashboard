<script lang="ts">
	import type { ActionData, PageData } from './$types';
	import { formatRupiah } from '$lib/format';
	import SpendChart from '$lib/components/SpendChart.svelte';
	import MonthlySpendChart from '$lib/components/MonthlySpendChart.svelte';
	import * as Card from '$lib/components/ui/card/index.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import X from '@lucide/svelte/icons/x';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { AnimatedNumber } from '$lib/components/motion';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Search from '@lucide/svelte/icons/search';
	import Plus from '@lucide/svelte/icons/plus';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const [year, monthNum] = $derived(data.filters.month.split('-').map(Number));
	const monthLabel = $derived(
		new Date(year, monthNum - 1, 1).toLocaleString('en-GB', {
			month: 'long',
			year: 'numeric'
		})
	);

	function prevMonthLabel(month: string): string {
		const [y, m] = month.split('-').map(Number);
		const d = new Date(y, m - 2, 1);
		return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
	}
	function nextMonthLabel(month: string): string {
		const [y, m] = month.split('-').map(Number);
		const d = new Date(y, m, 1);
		return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
	}

	function diffPercent(current: number, prev: number): number | null {
		if (prev === 0) return null;
		return Math.round(((current - prev) / prev) * 100);
	}

	const trend = $derived(diffPercent(data.summary.total, data.summary.previousTotal));
	const currentMonth = $derived(data.today.slice(0, 7));

	// A failed save re-renders the page with `form.error`: reopen the dialog so
	// the message is next to the fields it is about.
	// svelte-ignore state_referenced_locally
	let addOpen = $state(Boolean(form && 'error' in form && form.error));

	function dayLabel(day: string): string {
		if (day === data.today) return 'Today';
		const y = new Date(data.today + 'T00:00:00');
		y.setDate(y.getDate() - 1);
		const yesterday = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
		if (day === yesterday) return 'Yesterday';
		return new Date(day + 'T00:00:00').toLocaleDateString('en-GB', {
			weekday: 'long',
			day: 'numeric',
			month: 'long'
		});
	}

	// Transactions grouped by calendar day, newest day first, with a day total.
	const days = $derived.by(() => {
		const map = new Map<string, typeof data.spends>();
		for (const s of data.spends) {
			const day = s.occurredAt.slice(0, 10);
			if (!map.has(day)) map.set(day, []);
			map.get(day)!.push(s);
		}
		return [...map.entries()]
			.sort(([a], [b]) => b.localeCompare(a))
			.map(([day, rows]) => ({ day, rows, total: rows.reduce((t, r) => t + r.amount, 0) }));
	});

	const summaryLine = $derived.by(() => {
		const n = data.summary.count;
		const count = `${n} transaction${n === 1 ? '' : 's'}`;
		if (trend === null) return `${count}.`;
		if (trend === 0) return `${count}, about the same as the month before.`;
		return `${count}, ${Math.abs(trend)}% ${trend > 0 ? 'more' : 'less'} than the month before.`;
	});

	// Merge sebuah override ke atas filter yang sedang aktif, supaya navigasi
	// bulan/kategori tidak menghapus pencarian yang sedang berjalan (dan
	// sebaliknya). Kunci yang di-set ke undefined berarti "hapus filter itu".
	function buildQuery(overrides: { month?: string; category?: string; q?: string } = {}): string {
		const month = 'month' in overrides ? overrides.month : data.filters.month;
		const category = 'category' in overrides ? overrides.category : data.filters.category;
		const q = 'q' in overrides ? overrides.q : data.filters.q;
		const params = new URLSearchParams();
		if (month) params.set('month', month);
		if (category) params.set('category', category);
		if (q) params.set('q', q);
		return params.toString();
	}
</script>

<PageHeader title="Spending" description="Where your money went, month by month.">
	{#snippet actions()}
		<nav aria-label="Month" class="bg-card flex items-center rounded-md border">
			<Button
				variant="ghost"
				size="icon"
				href="/spends?{buildQuery({ month: prevMonthLabel(data.filters.month) })}"
				aria-label="Previous month"
			>
				<ChevronLeft />
			</Button>
			<form method="get" class="contents">
				{#if data.filters.category}<input
						type="hidden"
						name="category"
						value={data.filters.category}
					/>{/if}
				{#if data.filters.q}<input type="hidden" name="q" value={data.filters.q} />{/if}
				<label for="spend-month" class="sr-only">Month</label>
				<input
					id="spend-month"
					class="hover:bg-muted h-10 w-40 cursor-pointer rounded-sm bg-transparent px-2 text-center text-sm font-medium pointer-coarse:h-11"
					type="month"
					name="month"
					value={data.filters.month}
					onchange={(e) => (e.currentTarget as HTMLInputElement).form?.requestSubmit()}
				/>
			</form>
			<Button
				variant="ghost"
				size="icon"
				href="/spends?{buildQuery({ month: nextMonthLabel(data.filters.month) })}"
				aria-label="Next month"
			>
				<ChevronRight />
			</Button>
		</nav>
		{#if data.filters.month !== currentMonth}
			<Button variant="ghost" href="/spends?{buildQuery({ month: currentMonth })}"
				>This month</Button
			>
		{/if}
		<Button onclick={() => (addOpen = true)}><Plus />Add spend</Button>
	{/snippet}
</PageHeader>

<div class="grid gap-4 @4xl/main:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
	<Card.Root aria-label="Summary for {monthLabel}">
		<Card.Header>
			<Card.Description>Spent in {monthLabel}</Card.Description>
			<Card.Title class="text-3xl font-semibold tabular-nums sm:text-4xl">
				<AnimatedNumber value={data.summary.total} format={formatRupiah} />
			</Card.Title>
			<p class="text-ink-2">{summaryLine}</p>
		</Card.Header>
		{#if data.summary.byCategory.length > 0}
			<Card.Content>
				<h2 class="section-label mb-2">By category</h2>
				<ul class="-mx-2 space-y-0.5">
					{#each data.summary.byCategory as row (row.category)}
						{@const pct =
							data.summary.total > 0 ? Math.round((row.total / data.summary.total) * 100) : 0}
						<li>
							<a
								href="/spends?{buildQuery({ category: row.category })}"
								class="hover:bg-muted block rounded-md px-2 py-2 transition-colors duration-150 {data
									.filters.category === row.category
									? 'bg-accent-soft'
									: ''}"
								aria-current={data.filters.category === row.category ? 'true' : undefined}
							>
								<span class="flex items-baseline justify-between gap-3 text-sm">
									<span class="min-w-0 truncate font-medium capitalize">{row.category}</span>
									<span class="shrink-0 tabular-nums">
										{formatRupiah(row.total)}
										<span class="text-muted-foreground">· {pct}%</span>
									</span>
								</span>
								<span
									class="bg-muted mt-1.5 block h-1.5 overflow-hidden rounded-full"
									aria-hidden="true"
								>
									<span
										class="bg-primary/70 block h-full rounded-full"
										style="width: {Math.max(pct, 2)}%"
									></span>
								</span>
							</a>
						</li>
					{/each}
				</ul>
			</Card.Content>
		{/if}
	</Card.Root>

	<div class="grid content-start gap-4">
		<SpendChart data={data.daily} today={data.today} />
		<MonthlySpendChart data={data.monthly} currentMonth={data.filters.month} />
	</div>
</div>

<section aria-labelledby="tx-heading" class="mt-10 space-y-4">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<h2 id="tx-heading" class="text-lg font-semibold">Transactions</h2>
		<form method="get" role="search" class="flex w-full gap-2 sm:w-auto">
			<input type="hidden" name="month" value={data.filters.month} />
			{#if data.filters.category}<input
					type="hidden"
					name="category"
					value={data.filters.category}
				/>{/if}
			<label for="spend-search" class="sr-only">Search spending</label>
			<div class="relative min-w-0 flex-1 sm:w-80">
				<Search
					class="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
					aria-hidden="true"
				/>
				<Input
					id="spend-search"
					type="search"
					class="ps-9"
					name="q"
					value={data.filters.q ?? ''}
					placeholder="Merchant, note or category"
					autocomplete="off"
					enterkeyhint="search"
				/>
			</div>
			<Button type="submit" variant="outline">Search</Button>
		</form>
	</div>

	{#if data.filters.category || data.filters.q}
		<div class="flex flex-wrap gap-2">
			{#if data.filters.category}
				<a class="chip chip-active capitalize" href="/spends?{buildQuery({ category: undefined })}">
					{data.filters.category}<X class="size-3.5" aria-hidden="true" /><span class="sr-only"
						>Remove category filter</span
					>
				</a>
			{/if}
			{#if data.filters.q}
				<a class="chip chip-active" href="/spends?{buildQuery({ q: undefined })}">
					"{data.filters.q}"<X class="size-3.5" aria-hidden="true" /><span class="sr-only"
						>Clear search</span
					>
				</a>
			{/if}
		</div>
	{/if}

	{#if data.spends.length === 0}
		<div class="rounded-lg border border-dashed px-4 py-10 text-center">
			<p class="font-medium">
				{data.filters.q || data.filters.category
					? 'Nothing matches these filters'
					: `No spending recorded in ${monthLabel}`}
			</p>
			<p class="text-muted-foreground mt-1 text-sm">
				{data.filters.q || data.filters.category
					? 'Try another word, or remove a filter.'
					: 'Add one by hand, or share a receipt photo to this app from your phone.'}
			</p>
			{#if !data.filters.q && !data.filters.category}
				<Button class="mt-4" onclick={() => (addOpen = true)}><Plus />Add spend</Button>
			{/if}
		</div>
	{:else}
		<div class="space-y-6">
			{#each days as group (group.day)}
				<section aria-labelledby="day-{group.day}">
					<header class="mb-2 flex items-baseline justify-between gap-3 px-1">
						<h3 id="day-{group.day}" class="text-ink-2 text-sm font-semibold">
							{dayLabel(group.day)}
						</h3>
						<span class="text-muted-foreground text-sm tabular-nums"
							>{formatRupiah(group.total)}</span
						>
					</header>
					<ul class="bg-card divide-y overflow-hidden rounded-lg border">
						{#each group.rows as s (s.id)}
							<li>
								<a
									href="/spends/{s.id}"
									class="hover:bg-muted flex min-h-14 items-center gap-3 px-4 py-3 transition-colors duration-150"
								>
									<span class="min-w-0 flex-1">
										<span class="block truncate font-medium"
											>{s.merchant ?? s.note ?? 'No merchant'}</span
										>
										<span
											class="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 text-sm"
										>
											{#if s.category}<span class="capitalize">{s.category}</span>{/if}
											{#if s.method}<span aria-hidden="true">·</span><span>{s.method}</span>{/if}
											{#if s.merchant && s.note}<span aria-hidden="true">·</span><span
													class="truncate">{s.note}</span
												>{/if}
										</span>
									</span>
									<span class="shrink-0 text-right font-semibold tabular-nums"
										>{formatRupiah(s.amount)}</span
									>
								</a>
							</li>
						{/each}
					</ul>
				</section>
			{/each}
		</div>
	{/if}
</section>

<Dialog.Root bind:open={addOpen}>
	<Dialog.Content class="sm:max-w-lg">
		<Dialog.Header>
			<Dialog.Title>Add spend</Dialog.Title>
			<Dialog.Description>Only the amount and date are needed.</Dialog.Description>
		</Dialog.Header>
		<form id="spend-form" method="post" action="?/create" class="grid gap-4">
			<div class="grid gap-4 sm:grid-cols-2">
				<div class="grid gap-1.5">
					<Label for="spend-amount">Amount (Rp)</Label>
					<Input id="spend-amount" name="amount" inputmode="numeric" required autocomplete="off" />
				</div>
				<div class="grid gap-1.5">
					<Label for="spend-date">Date</Label>
					<Input id="spend-date" name="occurred_at" type="date" value={data.today} required />
				</div>
			</div>
			<div class="grid gap-1.5">
				<Label for="spend-category">Category</Label>
				<Input id="spend-category" name="category" list="spend-categories" autocomplete="off" />
			</div>
			<div class="grid gap-1.5">
				<Label for="spend-merchant"
					>Merchant <span class="text-muted-foreground font-normal">(optional)</span></Label
				>
				<Input id="spend-merchant" name="merchant" autocomplete="off" />
			</div>
			<div class="grid gap-1.5">
				<Label for="spend-note"
					>Note <span class="text-muted-foreground font-normal">(optional)</span></Label
				>
				<Input id="spend-note" name="note" autocomplete="off" />
			</div>
			<datalist id="spend-categories">
				{#each data.categories as c (c)}
					<option value={c}></option>
				{/each}
			</datalist>
			{#if form && 'error' in form && form.error}
				<p role="alert" class="bg-danger-soft text-destructive rounded-md px-3 py-2 text-sm">
					{form.error}
				</p>
			{/if}
			<Dialog.Footer>
				<Button variant="outline" onclick={() => (addOpen = false)}>Cancel</Button>
				<Button type="submit">Save spend</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
