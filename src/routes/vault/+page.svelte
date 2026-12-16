<script lang="ts">
	import PageHeader from '$lib/components/PageHeader.svelte';
	import type { PageData } from './$types';
	import * as Card from '$lib/components/ui/card/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import FolderOpen from '@lucide/svelte/icons/folder-open';
	import Plus from '@lucide/svelte/icons/plus';
	import Check from '@lucide/svelte/icons/check';

	let { data }: { data: PageData } = $props();

	function formatDate(iso: string): string {
		return iso.slice(0, 16).replace('T', ' ');
	}

	function vaultHref(path: string): string {
		return `/vault/${path.split('/').map(encodeURIComponent).join('/')}`;
	}
</script>

{#snippet noteLink(path: string, title: string)}
	<a
		class="hover:text-primary font-medium underline-offset-4 hover:underline"
		href={vaultHref(path)}
	>
		{title}
	</a>
{/snippet}

<PageHeader title="Vault" description="Your Obsidian notes: tasks, journal, roadmap and captures.">
	{#snippet actions()}
		<Button variant="outline" href="/vault/browse"><FolderOpen />Browse notes</Button>
		<Button href="/vault/new"><Plus />New note</Button>
	{/snippet}
</PageHeader>

<div>
	<div class="grid gap-4 @4xl/main:grid-cols-3">
		<Card.Root>
			<Card.Header>
				<Card.Title>Tasks</Card.Title>
			</Card.Header>
			<Card.Content class="space-y-3">
				<ul class="space-y-0.5">
					{#each data.tasks as task (task.id)}
						<li class="flex items-center gap-1">
							<form method="post" action="?/toggleTask">
								<input type="hidden" name="id" value={task.id} />
								<button
									type="submit"
									class="group/check flex size-11 items-center justify-center rounded-md"
									aria-label={task.done
										? `Mark "${task.text}" as not done`
										: `Mark "${task.text}" as done`}
								>
									<span
										class="flex size-6 items-center justify-center rounded-full border-2 transition-colors duration-150 {task.done
											? 'border-success bg-success text-background'
											: 'border-input group-hover/check:border-primary'}"
									>
										{#if task.done}<Check class="size-4" strokeWidth={3} />{/if}
									</span>
								</button>
							</form>
							<span class={task.done ? 'text-muted-foreground line-through' : ''}>
								{task.text}
							</span>
						</li>
					{:else}
						<li class="text-muted-foreground text-sm">No tasks yet.</li>
					{/each}
				</ul>

				<form method="post" action="?/addTask" class="flex gap-2">
					<Input
						type="text"
						name="text"
						placeholder="Add a task"
						aria-label="New task"
						class="flex-1"
						required
					/>
					<Button variant="outline" type="submit">Add</Button>
				</form>
				<p class="text-muted-foreground text-sm">
					Saved to <code class="text-foreground">Dashboard Sync/Tasks.md</code> - can also be edited directly
					in Obsidian.
				</p>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header>
				<Card.Title>Journal</Card.Title>
			</Card.Header>
			<Card.Content>
				<ul class="space-y-2">
					{#each data.journal as note (note.path)}
						<li>
							{@render noteLink(note.path, note.title)}
							<div class="text-muted-foreground text-sm">{formatDate(note.updatedAt)}</div>
						</li>
					{:else}
						<li class="text-muted-foreground text-sm">No entries.</li>
					{/each}
				</ul>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header>
				<Card.Title>Roadmap</Card.Title>
			</Card.Header>
			<Card.Content>
				<ul class="space-y-2">
					{#each data.roadmap as note (note.path)}
						<li class="flex flex-wrap items-center gap-2">
							{@render noteLink(note.path, note.title)}
							{#if note.frontmatter.status}
								<Badge variant="outline">{note.frontmatter.status}</Badge>
							{/if}
						</li>
					{:else}
						<li class="text-muted-foreground text-sm">No items.</li>
					{/each}
				</ul>
			</Card.Content>
		</Card.Root>

		<Card.Root class="@4xl/main:col-span-3">
			<Card.Header>
				<Card.Title>Captures from the dashboard</Card.Title>
			</Card.Header>
			<Card.Content>
				<ul class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
					{#each data.captures as note (note.path)}
						<li class="bg-well rounded-md border p-3">
							{@render noteLink(note.path, note.title)}
							{#if note.excerpt}
								<p class="text-muted-foreground mt-1 truncate text-sm">{note.excerpt}</p>
							{/if}
						</li>
					{:else}
						<li class="text-muted-foreground text-sm">No captures yet.</li>
					{/each}
				</ul>
			</Card.Content>
		</Card.Root>
	</div>
</div>
