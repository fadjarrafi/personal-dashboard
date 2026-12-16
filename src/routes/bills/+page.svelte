<script lang="ts">
	import type { ActionData, PageData } from './$types';
	import { formatRupiah, dueLabel, shortDate } from '$lib/format';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import Plus from '@lucide/svelte/icons/plus';
	import NotificationSetup from '$lib/components/NotificationSetup.svelte';
	import * as Card from '$lib/components/ui/card/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { NativeSelect } from '$lib/components/ui/native-select/index.js';
	import { AnimatedGroup } from '$lib/components/motion';
	import Check from '@lucide/svelte/icons/check';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	let recurrence = $state('monthly');

	const categoryLabels: Record<string, string> = {
		listrik: 'Electricity',
		internet: 'Internet',
		cicilan: 'Installment',
		langganan: 'Subscription',
		kartu_kredit: 'Credit Card',
		lainnya: 'Other'
	};
	const recurrenceLabels: Record<string, string> = {
		none: 'One-time',
		monthly: 'Monthly',
		weekly: 'Weekly',
		custom_days: 'Every N days'
	};
	const statusLabels: Record<string, string> = {
		overdue: 'Overdue',
		due_soon: 'Due soon',
		upcoming: 'Upcoming'
	};
	// svelte-ignore state_referenced_locally
	let addOpen = $state(Boolean(form && 'error' in form && form.error));

	const groups = $derived(
		(['overdue', 'due_soon', 'upcoming'] as const)
			.map((status) => {
				const rows = data.bills.filter((b) => b.status === status);
				return {
					status,
					title: { overdue: 'Overdue', due_soon: 'Due soon', upcoming: 'Later' }[status],
					rows,
					total: rows.reduce((t, b) => t + b.amount, 0)
				};
			})
			.filter((g) => g.rows.length > 0)
	);

	const dueTone: Record<string, string> = {
		overdue: 'text-destructive font-medium',
		due_soon: 'text-warning font-medium',
		upcoming: 'text-muted-foreground'
	};
</script>

<PageHeader title="Bills" description="Recurring payments, and when each one is due next.">
	{#snippet actions()}
		<Button onclick={() => (addOpen = true)}><Plus />Add bill</Button>
	{/snippet}
</PageHeader>

<div class="grid items-start gap-8 @4xl/main:grid-cols-[minmax(0,1fr)_20rem]">
	<div class="space-y-8">
		{#if data.bills.length === 0}
			<div class="rounded-lg border border-dashed px-4 py-10 text-center">
				<p class="font-medium">No bills yet</p>
				<p class="text-muted-foreground mt-1 text-sm">
					Add the ones you pay every month, and they will show up here before they are due.
				</p>
				<Button class="mt-4" onclick={() => (addOpen = true)}><Plus />Add bill</Button>
			</div>
		{:else}
			{#each groups as group (group.status)}
				<section aria-labelledby="bills-{group.status}">
					<header class="mb-2 flex items-baseline justify-between gap-3 px-1">
						<h2 id="bills-{group.status}" class="font-semibold">
							{group.title}
							<span class="text-muted-foreground text-sm font-normal">{group.rows.length}</span>
						</h2>
						<span class="text-muted-foreground text-sm tabular-nums"
							>{formatRupiah(group.total)}</span
						>
					</header>
					<AnimatedGroup class="bg-card divide-y overflow-hidden rounded-lg border">
						{#each group.rows as b (b.id)}
							<div class="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
								<a href="/bills/{b.id}" class="group min-w-48 flex-1">
									<span class="block font-medium group-hover:underline">{b.title}</span>
									<span class="mt-0.5 flex flex-wrap gap-x-2 text-sm">
										<span class={dueTone[b.status]}>{dueLabel(b.daysUntilDue)}</span>
										<span class="text-muted-foreground" aria-hidden="true">·</span>
										<span class="text-muted-foreground">{shortDate(b.nextDueAt)}</span>
										<span class="text-muted-foreground" aria-hidden="true">·</span>
										<span class="text-muted-foreground"
											>{categoryLabels[b.category]}, {recurrenceLabels[
												b.recurrence
											].toLowerCase()}</span
										>
									</span>
								</a>
								<span class="font-semibold tabular-nums">{formatRupiah(b.amount)}</span>
								<form method="post" action="/bills/{b.id}?/markPaid">
									<Button
										variant={b.status === 'upcoming' ? 'ghost' : 'outline'}
										size="sm"
										type="submit"
									>
										<Check />Mark paid<span class="sr-only">: {b.title}</span>
									</Button>
								</form>
							</div>
						{/each}
					</AnimatedGroup>
				</section>
			{/each}
		{/if}
	</div>

	<Card.Root aria-labelledby="notify-heading">
		<Card.Header>
			<Card.Title id="notify-heading">Reminders</Card.Title>
			<Card.Description>
				Get a notification on this device a few days before a bill is due, and on the day itself.
			</Card.Description>
		</Card.Header>
		<Card.Content>
			<NotificationSetup deviceCount={data.devices.length} />
		</Card.Content>
	</Card.Root>
</div>

<Dialog.Root bind:open={addOpen}>
	<Dialog.Content class="sm:max-w-lg">
		<Dialog.Header>
			<Dialog.Title>Add bill</Dialog.Title>
			<Dialog.Description
				>After you mark it paid, the next due date moves forward by itself.</Dialog.Description
			>
		</Dialog.Header>
		<form method="post" action="?/create" class="grid gap-4">
			<div class="grid gap-1.5">
				<Label for="bill-title">Name</Label>
				<Input id="bill-title" name="title" required autocomplete="off" />
			</div>
			<div class="grid gap-4 sm:grid-cols-2">
				<div class="grid gap-1.5">
					<Label for="bill-amount">Amount (Rp)</Label>
					<Input id="bill-amount" name="amount" inputmode="numeric" required autocomplete="off" />
				</div>
				<div class="grid gap-1.5">
					<Label for="bill-due">Next due date</Label>
					<Input id="bill-due" name="next_due_at" type="date" required />
				</div>
				<div class="grid gap-1.5">
					<Label for="bill-category">Category</Label>
					<NativeSelect id="bill-category" class="w-full" name="category">
						{#each data.categories as c (c)}
							<option value={c}>{categoryLabels[c]}</option>
						{/each}
					</NativeSelect>
				</div>
				<div class="grid gap-1.5">
					<Label for="bill-recurrence">Repeats</Label>
					<NativeSelect
						id="bill-recurrence"
						class="w-full"
						name="recurrence"
						bind:value={recurrence}
					>
						{#each data.recurrences as r (r)}
							<option value={r}>{recurrenceLabels[r]}</option>
						{/each}
					</NativeSelect>
				</div>
			</div>
			{#if recurrence === 'custom_days'}
				<div class="grid gap-1.5">
					<Label for="bill-interval">Every how many days?</Label>
					<Input id="bill-interval" name="interval_days" type="number" min="1" required />
				</div>
			{/if}
			{#if form && 'error' in form && form.error}
				<p role="alert" class="bg-danger-soft text-destructive rounded-md px-3 py-2 text-sm">
					{form.error}
				</p>
			{/if}
			<Dialog.Footer>
				<Button variant="outline" onclick={() => (addOpen = false)}>Cancel</Button>
				<Button type="submit">Save bill</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
