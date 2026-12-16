<script lang="ts">
	import type { ActionData, PageData } from './$types';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Textarea } from '$lib/components/ui/textarea/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Checkbox } from '$lib/components/ui/checkbox/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import { dueLabel, shortDate } from '$lib/format';
	import Plus from '@lucide/svelte/icons/plus';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import { NativeSelect } from '$lib/components/ui/native-select/index.js';
	import { AnimatedGroup } from '$lib/components/motion';
	import Check from '@lucide/svelte/icons/check';
	import Pin from '@lucide/svelte/icons/pin';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const priorityLabels: Record<string, string> = {
		low: 'Low',
		normal: 'Normal',
		high: 'High'
	};
	const statusLabels: Record<string, string> = {
		done: 'Done',
		overdue: 'Overdue',
		due_soon: 'Due soon',
		upcoming: 'Upcoming',
		no_due_date: 'No due date'
	};

	const groupOrder = ['overdue', 'due_soon', 'upcoming', 'no_due_date', 'done'] as const;
	const groupTitles: Record<string, string> = {
		overdue: 'Past due',
		due_soon: 'Coming up',
		upcoming: 'Later',
		no_due_date: 'Someday',
		done: 'Completed'
	};
	const groups = $derived(
		groupOrder
			.map((status) => ({ status, rows: data.tasks.filter((t) => t.status === status) }))
			.filter((g) => g.rows.length > 0)
	);

	const dueTone: Record<string, string> = {
		overdue: 'text-destructive font-medium',
		due_soon: 'text-warning font-medium'
	};

	const doneHref = $derived(
		'?' +
			new URLSearchParams({
				...(data.tag ? { tag: data.tag } : {}),
				...(data.includeDone ? {} : { done: '1' })
			}).toString()
	);
</script>

<PageHeader title="Tasks" description="Things to do, the most urgent first.">
	{#snippet actions()}
		{#if data.tags.length > 0}
			<form method="get" class="inline-flex">
				{#if data.includeDone}<input type="hidden" name="done" value="1" />{/if}
				<NativeSelect
					name="tag"
					aria-label="Filter by tag"
					value={data.tag ?? ''}
					onchange={(e) => (e.currentTarget as HTMLSelectElement).form?.submit()}
				>
					<option value="">All tags</option>
					{#each data.tags as t (t)}
						<option value={t}>{t}</option>
					{/each}
				</NativeSelect>
			</form>
		{/if}
		<Button variant="outline" href={doneHref}>
			{data.includeDone ? 'Hide completed' : 'Show completed'}
		</Button>
	{/snippet}
</PageHeader>

<form
	method="post"
	action="?/create"
	class="bg-card mb-8 rounded-lg border p-4 sm:p-5"
	aria-labelledby="task-add-heading"
>
	<h2 id="task-add-heading" class="sr-only">Add a task</h2>
	<div class="flex flex-wrap items-end gap-3">
		<div class="min-w-56 flex-[3] space-y-1.5">
			<Label for="task-title">New task</Label>
			<Input
				id="task-title"
				name="title"
				placeholder="What needs doing?"
				required
				autocomplete="off"
			/>
		</div>
		<div class="min-w-40 flex-1 space-y-1.5">
			<Label for="task-due"
				>Due <span class="text-muted-foreground font-normal">(optional)</span></Label
			>
			<Input id="task-due" name="due_at" type="date" />
		</div>
		<Button type="submit" class="w-full sm:w-auto"><Plus />Add task</Button>
	</div>
	<details class="group mt-3">
		<summary
			class="text-primary inline-flex cursor-pointer list-none items-center gap-1 rounded-sm text-sm font-medium [&::-webkit-details-marker]:hidden"
		>
			More options
			<ChevronDown
				class="size-4 transition-transform duration-150 group-open:rotate-180"
				aria-hidden="true"
			/>
		</summary>
		<div class="mt-4 grid gap-4 sm:grid-cols-2">
			<div class="space-y-1.5 sm:col-span-2">
				<Label for="task-notes">Notes</Label>
				<Textarea id="task-notes" name="notes" rows={2} />
			</div>
			<div class="space-y-1.5">
				<Label for="task-priority">Priority</Label>
				<NativeSelect id="task-priority" class="w-full" name="priority" value="normal">
					{#each data.priorities as p (p)}
						<option value={p}>{priorityLabels[p]}</option>
					{/each}
				</NativeSelect>
			</div>
			<div class="space-y-1.5">
				<Label for="task-tags"
					>Tags <span class="text-muted-foreground font-normal">(comma separated)</span></Label
				>
				<Input id="task-tags" name="tags" list="known-tags" autocomplete="off" />
				<datalist id="known-tags">
					{#each data.tags as t (t)}
						<option value={t}></option>
					{/each}
				</datalist>
			</div>
			<div class="flex items-center gap-2">
				<Checkbox id="task-pinned" name="pinned" />
				<Label for="task-pinned" class="font-normal">Pin to the top</Label>
			</div>
		</div>
	</details>
	{#if form && 'error' in form && form.error}
		<p role="alert" class="bg-danger-soft text-destructive mt-3 rounded-md px-3 py-2 text-sm">
			{form.error}
		</p>
	{/if}
</form>

{#if data.tasks.length === 0}
	<div class="rounded-lg border border-dashed px-4 py-10 text-center">
		<p class="font-medium">{data.tag ? `No tasks tagged "${data.tag}"` : 'Nothing to do'}</p>
		<p class="text-muted-foreground mt-1 text-sm">
			{data.tag
				? 'Pick another tag, or show all tags.'
				: 'Add a task above when something comes up.'}
		</p>
	</div>
{:else}
	<div class="space-y-8">
		{#each groups as group (group.status)}
			<section aria-labelledby="tasks-{group.status}">
				<h2 id="tasks-{group.status}" class="mb-2 px-1 font-semibold">
					{groupTitles[group.status]}
					<span class="text-muted-foreground text-sm font-normal">{group.rows.length}</span>
				</h2>
				<AnimatedGroup class="bg-card divide-y overflow-hidden rounded-lg border">
					{#each group.rows as t (t.id)}
						<div class="flex items-start gap-1 px-2 py-1.5 sm:px-3">
							<form method="post" action="?/toggleDone">
								<input type="hidden" name="id" value={t.id} />
								<button
									type="submit"
									class="group/check flex size-11 items-center justify-center rounded-md"
									aria-label={t.doneAt
										? `Mark "${t.title}" as not done`
										: `Mark "${t.title}" as done`}
								>
									<span
										class="flex size-6 items-center justify-center rounded-full border-2 transition-colors duration-150 {t.doneAt
											? 'border-success bg-success text-background'
											: 'border-input group-hover/check:border-primary'}"
									>
										{#if t.doneAt}<Check class="size-4" strokeWidth={3} />{/if}
									</span>
								</button>
							</form>
							<a href="/tasks/{t.id}" class="group min-w-0 flex-1 py-2">
								<span
									class="block font-medium group-hover:underline {t.doneAt
										? 'text-muted-foreground line-through'
										: ''}"
								>
									{t.title}
								</span>
								<span
									class="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm"
								>
									{#if t.dueAt && !t.doneAt}
										<span class={dueTone[t.status] ?? ''}
											>{t.daysUntilDue !== null ? dueLabel(t.daysUntilDue) : ''}</span
										>
										<span>{shortDate(t.dueAt)}</span>
									{/if}
									{#if t.priority === 'high'}
										<Badge variant="destructive">High priority</Badge>
									{:else if t.priority === 'low'}
										<span>Low priority</span>
									{/if}
									{#each t.tags as tag (tag)}
										<Badge variant="secondary">#{tag}</Badge>
									{/each}
								</span>
							</a>
							<form method="post" action="?/togglePin">
								<input type="hidden" name="id" value={t.id} />
								<Button
									variant="ghost"
									size="icon"
									class={t.pinned ? 'text-primary' : 'text-muted-foreground'}
									type="submit"
									aria-label={t.pinned ? `Unpin "${t.title}"` : `Pin "${t.title}" to the top`}
									aria-pressed={!!t.pinned}
								>
									<Pin class={t.pinned ? 'fill-current' : ''} />
								</Button>
							</form>
						</div>
					{/each}
				</AnimatedGroup>
			</section>
		{/each}
	</div>
{/if}
