<script lang="ts">
	import PageHeader from '$lib/components/PageHeader.svelte';
	import { shortDate } from '$lib/format';
	import type { PageData } from './$types';
	import ConfirmAction from '$lib/components/ConfirmAction.svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import Trash2 from '@lucide/svelte/icons/trash-2';

	let { data }: { data: PageData } = $props();

	function preview(body: string | null, url: string | null): string {
		const src = body ?? url ?? '';
		return src.length > 100 ? src.slice(0, 100) + '…' : src;
	}
</script>

<PageHeader
	title="Archive"
	description="Archived items stay here until you restore them. Deleting from here is permanent."
/>

{#if data.items.length === 0}
	<div class="rounded-lg border border-dashed px-4 py-10 text-center">
		<p class="font-medium">The archive is empty</p>
		<p class="text-muted-foreground mt-1 text-sm">
			Items you archive from the catalog end up here.
		</p>
	</div>
{:else}
	<p class="text-muted-foreground mb-3 px-1 text-sm">
		{data.items.length} archived item{data.items.length === 1 ? '' : 's'}
	</p>
	<ul class="bg-card divide-y overflow-hidden rounded-lg border">
		{#each data.items as item (item.id)}
			<li class="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
				<div class="min-w-48 flex-1">
					<p class="truncate font-medium">
						{item.title || item.url || preview(item.body ?? '', item.url) || 'Untitled'}
					</p>
					<p class="text-muted-foreground mt-0.5 text-sm">
						<span class="capitalize">{item.type}</span>
						{#if item.archivedAt}<span aria-hidden="true"> · </span>archived {shortDate(
								item.archivedAt
							)}{/if}
					</p>
				</div>
				<div class="flex gap-1">
					<form method="post" action="?/unarchive">
						<input type="hidden" name="id" value={item.id} />
						<Button variant="outline" size="sm" type="submit">
							<RotateCcw />Restore
						</Button>
					</form>
					<ConfirmAction
						action="?/delete"
						fields={{ id: item.id }}
						title="Delete permanently?"
						description="This item is removed for good. It cannot be undone."
						confirmLabel="Delete for good"
						destructive
						size="sm"
					>
						<Trash2 />Delete
					</ConfirmAction>
				</div>
			</li>
		{/each}
	</ul>
{/if}
