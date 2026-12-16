<script lang="ts">
	import PageHeader from '$lib/components/PageHeader.svelte';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { tick } from 'svelte';
	import { dndzone } from 'svelte-dnd-action';
	import Plus from '@lucide/svelte/icons/plus';
	import Search from '@lucide/svelte/icons/search';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import StickyCard from '$lib/components/StickyCard.svelte';
	import { stickyPlainText } from '$lib/stickies';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let q = $state('');
	// Live text per sticky (kept in sync by the cards) so search sees unsaved edits.
	let edited = $state<Record<number, string>>({});
	// Same for colour: dnd remounts cards from list data, which is stale until the next load.
	let colors = $state<Record<number, string>>({});

	// Local copy so drag-and-drop can reorder optimistically; resynced from the
	// server after any invalidation (create/delete/failed reorder).
	let list = $state(data.stickies);
	$effect(() => {
		list = data.stickies;
	});

	const flipDurationMs = 150;

	function text(id: number, html: string) {
		return stickyPlainText(edited[id] ?? html).toLowerCase();
	}

	const needle = $derived(q.trim().toLowerCase());
	const visible = $derived(
		needle ? list.filter((s) => text(s.id, s.content).includes(needle)) : list
	);
	// Reordering a filtered subset would scramble the hidden ones, so drag only on the full list.
	const canDrag = $derived(!needle);

	function handleConsider(e: CustomEvent<{ items: typeof list }>) {
		list = e.detail.items;
	}

	async function handleFinalize(e: CustomEvent<{ items: typeof list }>) {
		list = e.detail.items;
		try {
			const res = await fetch('/stickies/reorder', {
				method: 'PATCH',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ orderedIds: list.map((s) => s.id) })
			});
			if (!res.ok) throw new Error('reorder failed');
		} catch {
			await invalidateAll(); // roll back to server truth
		}
	}
</script>

<PageHeader title="Stickies" description="Quick notes you can colour and drag into any order.">
	{#snippet actions()}
		<div class="relative w-full sm:w-64">
			<Search
				class="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
				aria-hidden="true"
			/>
			<Input
				type="search"
				class="ps-9"
				placeholder="Search stickies…"
				aria-label="Search stickies"
				bind:value={q}
			/>
		</div>
		<form
			method="post"
			action="?/create"
			use:enhance={() =>
				async ({ update }) => {
					q = '';
					await update();
					await tick();
					document.querySelector<HTMLElement>('.sticky-editor')?.focus();
				}}
		>
			<Button type="submit"><Plus />Add sticky</Button>
		</form>
	{/snippet}
</PageHeader>

<div class="space-y-4">
	{#if data.stickies.length === 0}
		<p class="text-muted-foreground rounded-lg border border-dashed px-4 py-10 text-center">
			No stickies yet. Use “Add sticky” to jot something down.
		</p>
	{:else if visible.length === 0}
		<p class="text-muted-foreground rounded-lg border border-dashed px-4 py-10 text-center">
			No stickies match “{q}”.
		</p>
	{:else}
		<div
			class="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-4"
			use:dndzone={{
				items: visible,
				flipDurationMs,
				dragDisabled: !canDrag,
				dropTargetStyle: {}
			}}
			onconsider={handleConsider}
			onfinalize={handleFinalize}
		>
			{#each visible as s (s.id)}
				<div>
					<StickyCard
						id={s.id}
						content={edited[s.id] ?? s.content}
						color={colors[s.id] ?? s.color}
						draggable={canDrag}
						onedit={(id, html) => (edited[id] = html)}
						oncolor={(id, c) => (colors[id] = c)}
					/>
				</div>
			{/each}
		</div>
	{/if}
</div>
