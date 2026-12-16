<script lang="ts">
	import { formatRupiah } from '$lib/format';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import Calendar from '@lucide/svelte/icons/calendar';
	import ListChecks from '@lucide/svelte/icons/list-checks';
	import Wallet from '@lucide/svelte/icons/wallet';
	import type { TaskRow } from '$lib/server/kanban';

	let { task }: { task: TaskRow } = $props();

	const checklistDone = $derived(task.checklist.filter((i) => i.done).length);
	const checklistTotal = $derived(task.checklist.length);

	const isOverdue = $derived(
		task.dueDate !== null &&
			task.status !== 'done' &&
			new Date(task.dueDate) < new Date(todayStart())
	);

	function todayStart(): Date {
		const d = new Date();
		d.setHours(0, 0, 0, 0);
		return d;
	}

	function shortDate(iso: string): string {
		return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
	}
</script>

<a
	href="/kanban/{task.id}"
	class="bg-card hover:border-input block cursor-grab rounded-md border p-3 transition-colors duration-150 active:cursor-grabbing"
>
	<span class="flex items-start justify-between gap-2">
		<span class="min-w-0 flex-1 font-medium">{task.title}</span>
		{#if task.priority === 'high'}
			<Badge variant="destructive" class="shrink-0">High</Badge>
		{/if}
	</span>

	{#if task.description}
		<span class="text-muted-foreground mt-1 line-clamp-2 block text-sm">{task.description}</span>
	{/if}

	{#if task.tags.length > 0}
		<span class="mt-2 flex flex-wrap gap-1">
			{#each task.tags as tag (tag)}
				<Badge variant="secondary">#{tag}</Badge>
			{/each}
		</span>
	{/if}

	{#if task.dueDate || checklistTotal > 0 || task.spend}
		<span class="text-muted-foreground mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
			{#if task.dueDate}
				<span class="flex items-center gap-1 {isOverdue ? 'text-destructive font-medium' : ''}">
					<Calendar class="size-4" aria-hidden="true" /><span class="sr-only">Due</span>{shortDate(
						task.dueDate
					)}
				</span>
			{/if}
			{#if checklistTotal > 0}
				<span class="flex items-center gap-1">
					<ListChecks class="size-4" aria-hidden="true" />{checklistDone} of {checklistTotal}
				</span>
			{/if}
			{#if task.spend}
				<span class="flex items-center gap-1">
					<Wallet class="size-4" aria-hidden="true" />{formatRupiah(task.spend.amount)}
				</span>
			{/if}
		</span>
	{/if}
</a>
