<script lang="ts">
	import PageHeader from '$lib/components/PageHeader.svelte';
	import type { PageData } from './$types';
	import ConfirmAction from '$lib/components/ConfirmAction.svelte';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { AnimatedGroup } from '$lib/components/motion';
	import Plus from '@lucide/svelte/icons/plus';
	import Archive from '@lucide/svelte/icons/archive';
	import Trash2 from '@lucide/svelte/icons/trash-2';

	let { data }: { data: PageData } = $props();

	function relTime(iso: string): string {
		const diffMs = Date.now() - new Date(iso).getTime();
		const mins = Math.round(diffMs / 60_000);
		if (mins < 1) return 'just now';
		if (mins < 60) return `${mins} min ago`;
		const hours = Math.round(mins / 60);
		if (hours < 24) return `${hours} h ago`;
		const days = Math.round(hours / 24);
		return `${days} day(s) ago`;
	}
</script>

<PageHeader title="Boards" description="Free-form drawing boards for sketching ideas.">
	{#snippet actions()}
		<form method="post" action="?/create" class="flex items-center gap-2">
			<label for="board-title" class="sr-only">New board title</label>
			<Input
				id="board-title"
				class="w-56"
				name="title"
				placeholder="Board name"
				autocomplete="off"
			/>
			<Button type="submit"><Plus />New board</Button>
		</form>
	{/snippet}
</PageHeader>

{#if data.boards.length === 0}
	<div class="rounded-lg border border-dashed px-4 py-10 text-center">
		<p class="font-medium">No boards yet</p>
		<p class="text-muted-foreground mt-1 text-sm">Give a board a name above to start sketching.</p>
	</div>
{:else}
	<AnimatedGroup class="grid gap-3 @2xl/main:grid-cols-2 @5xl/main:grid-cols-3">
		{#each data.boards as b (b.id)}
			<article
				class="bg-card hover:border-input flex flex-col rounded-lg border transition-colors duration-150"
			>
				<a href="/boards/{b.id}" class="group block flex-1 p-4">
					<h2 class="truncate font-semibold group-hover:underline">{b.title}</h2>
					<p class="text-muted-foreground mt-0.5 text-sm">Updated {relTime(b.updatedAt)}</p>
				</a>
				<div class="flex justify-end gap-1 border-t px-2 py-1.5">
					<form method="post" action="?/archive">
						<input type="hidden" name="id" value={b.id} />
						<Button variant="ghost" size="sm" type="submit">
							<Archive />Archive<span class="sr-only">: {b.title}</span>
						</Button>
					</form>
					<ConfirmAction
						action="?/delete"
						fields={{ id: b.id }}
						title="Delete this board?"
						description="The board and everything on it is removed. This cannot be undone."
						confirmLabel="Delete board"
						destructive
						size="sm"
					>
						<Trash2 />Delete<span class="sr-only">: {b.title}</span>
					</ConfirmAction>
				</div>
			</article>
		{/each}
	</AnimatedGroup>
{/if}
