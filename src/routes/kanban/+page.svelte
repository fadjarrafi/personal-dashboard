<script lang="ts">
	import PageHeader from '$lib/components/PageHeader.svelte';
	import { dndzone } from 'svelte-dnd-action';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import Plus from '@lucide/svelte/icons/plus';
	import { invalidateAll } from '$app/navigation';
	import type { ActionData, PageData } from './$types';
	import KanbanCard from '$lib/components/KanbanCard.svelte';
	import type { TaskRow, TaskStatus } from '$lib/server/kanban';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const COLUMNS: Array<{ status: TaskStatus; label: string }> = [
		{ status: 'todo', label: 'To do' },
		{ status: 'in_progress', label: 'In progress' },
		{ status: 'done', label: 'Done' }
	];

	let todo = $state<TaskRow[]>(data.columns.todo);
	let inProgress = $state<TaskRow[]>(data.columns.in_progress);
	let done = $state<TaskRow[]>(data.columns.done);

	// Resync lokal state dari server truth setelah invalidateAll() (mis. rollback
	// reorder yang gagal) atau navigasi client-side ke /kanban dari route lain.
	$effect(() => {
		todo = data.columns.todo;
		inProgress = data.columns.in_progress;
		done = data.columns.done;
	});

	function listFor(status: TaskStatus): TaskRow[] {
		if (status === 'todo') return todo;
		if (status === 'in_progress') return inProgress;
		return done;
	}
	function setFor(status: TaskStatus, items: TaskRow[]) {
		if (status === 'todo') todo = items;
		else if (status === 'in_progress') inProgress = items;
		else done = items;
	}

	const flipDurationMs = 150;

	function handleConsider(status: TaskStatus, e: CustomEvent<{ items: TaskRow[] }>) {
		setFor(status, e.detail.items);
	}

	async function handleFinalize(status: TaskStatus, e: CustomEvent<{ items: TaskRow[] }>) {
		setFor(status, e.detail.items);
		const orderedIds = e.detail.items.map((t) => t.id);
		try {
			const res = await fetch('/kanban/reorder', {
				method: 'PATCH',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ status, orderedIds })
			});
			if (!res.ok) throw new Error('reorder failed');
		} catch {
			// Rollback: refetch server truth kalau request gagal.
			await invalidateAll();
		}
	}
</script>

<PageHeader title="Kanban" description="Drag cards between columns as work moves along." />

{#if form && 'error' in form && form.error}
	<p role="alert" class="bg-danger-soft text-destructive mb-4 rounded-md px-3 py-2 text-sm">
		{form.error}
	</p>
{/if}

<div class="grid items-start gap-4 md:grid-cols-3">
	{#each COLUMNS as col (col.status)}
		<section
			aria-labelledby="col-{col.status}"
			class="bg-muted/60 flex min-w-0 flex-col rounded-lg p-2 sm:p-3"
		>
			<div class="mb-3 flex items-center justify-between px-1">
				<h2 id="col-{col.status}" class="font-semibold">{col.label}</h2>
				<span class="text-muted-foreground text-sm tabular-nums">{listFor(col.status).length}</span>
			</div>

			<ul
				class="flex min-h-16 flex-1 flex-col gap-2"
				aria-label="{col.label} cards"
				use:dndzone={{ items: listFor(col.status), flipDurationMs }}
				onconsider={(e) => handleConsider(col.status, e)}
				onfinalize={(e) => handleFinalize(col.status, e)}
			>
				{#each listFor(col.status) as task (task.id)}
					<li>
						<KanbanCard {task} />
					</li>
				{/each}
			</ul>

			<form method="post" action="?/create" class="mt-3 flex gap-2">
				<input type="hidden" name="status" value={col.status} />
				<Input
					name="title"
					placeholder="Add a card"
					aria-label="New card in {col.label}"
					autocomplete="off"
					required
				/>
				<Button variant="outline" size="icon" type="submit" aria-label="Add card to {col.label}"
					><Plus /></Button
				>
			</form>
		</section>
	{/each}
</div>
