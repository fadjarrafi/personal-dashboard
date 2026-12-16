<script lang="ts">
	import { page } from '$app/state';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import { goto } from '$app/navigation';
	import { tools, categories, toolsIn, type ToolCategory, type Tool } from '$lib/tools';
	import * as Tabs from '$lib/components/ui/tabs/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { AnimatedGroup } from '$lib/components/motion';
	import SearchIcon from '@lucide/svelte/icons/search';

	const ids = categories.map((c) => c.id);

	// Tab aktif disimpan di ?tab= supaya tombol back dari halaman tool kembali ke tab yang sama.
	const active = $derived.by((): ToolCategory => {
		const t = page.url.searchParams.get('tab') as ToolCategory | null;
		return t && ids.includes(t) ? t : 'dev';
	});

	function selectTab(v: string) {
		const url = new URL(page.url);
		url.searchParams.set('tab', v);
		goto(url, { replaceState: true, noScroll: true, keepFocus: true });
	}

	let query = $state('');
	const q = $derived(query.trim().toLowerCase());
	const results = $derived(
		q
			? tools.filter((t) =>
					`${t.label} ${t.description} ${t.keywords.join(' ')}`.toLowerCase().includes(q)
				)
			: []
	);
	const categoryLabel = Object.fromEntries(categories.map((c) => [c.id, c.label]));
</script>

<PageHeader
	title="Tools"
	description="{tools.length} small utilities that run in your browser. Nothing you paste is sent to the server."
>
	{#snippet actions()}
		<div class="relative w-full sm:w-72">
			<SearchIcon
				class="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
				aria-hidden="true"
			/>
			<Input
				type="search"
				class="ps-9"
				placeholder="Filter tools…"
				aria-label="Filter tools"
				bind:value={query}
			/>
		</div>
	{/snippet}
</PageHeader>

{#snippet grid(list: Tool[], showCategory = false)}
	<AnimatedGroup class="grid gap-3 @2xl/main:grid-cols-2 @5xl/main:grid-cols-3">
		{#each list as t (t.slug)}
			<a
				href="/tools/{t.slug}"
				class="bg-card hover:border-input group block h-full rounded-lg border p-4 transition-colors duration-150"
			>
				<span class="flex items-baseline justify-between gap-2">
					<span class="font-semibold group-hover:underline">{t.label}</span>
					{#if showCategory}<span class="text-muted-foreground text-sm"
							>{categoryLabel[t.category]}</span
						>{/if}
				</span>
				<span class="text-muted-foreground mt-1 block text-sm">{t.description}</span>
			</a>
		{/each}
	</AnimatedGroup>
{/snippet}

{#if q}
	<p class="sr-only" role="status">
		{results.length}
		{results.length === 1 ? 'tool matches' : 'tools match'}
	</p>
	{#if results.length}
		{@render grid(results, true)}
	{:else}
		<p class="text-muted-foreground rounded-lg border border-dashed px-4 py-6 text-center">
			No tool matches “{query}”. Try a shorter word, like “json” or “color”.
		</p>
	{/if}
{:else}
	<Tabs.Root value={active} onValueChange={selectTab}>
		<div class="-mx-1 overflow-x-auto px-1 pb-1">
			<Tabs.List aria-label="Tool categories">
				{#each categories as c (c.id)}
					<Tabs.Trigger value={c.id} class="px-3">
						{c.label}
						<span class="text-muted-foreground tabular-nums">{toolsIn(c.id).length}</span>
					</Tabs.Trigger>
				{/each}
			</Tabs.List>
		</div>
		{#each categories as c (c.id)}
			<Tabs.Content value={c.id} class="pt-4">
				{@render grid(toolsIn(c.id))}
			</Tabs.Content>
		{/each}
	</Tabs.Root>
{/if}
