<script lang="ts">
	// Home overview: what was spent this month, and the few things that need
	// attention. Real numbers from loadOverview() only — nothing is invented.
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import * as Card from '$lib/components/ui/card/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { AnimatedNumber } from '$lib/components/motion';
	import { formatRupiah } from '$lib/format';

	interface Props {
		spend: { total: number; previousTotal: number; count: number };
		bills: { overdue: number; dueSoon: number };
		tasks: { open: number; overdue: number };
	}

	let { spend, bills, tasks }: Props = $props();

	const month = new Date().toLocaleDateString('en-GB', { month: 'long' });
	const plural = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`;

	const delta = $derived(
		spend.previousTotal > 0
			? Math.round(((spend.total - spend.previousTotal) / spend.previousTotal) * 100)
			: null
	);

	const comparison = $derived.by(() => {
		if (delta === null) return 'Nothing recorded last month to compare with.';
		if (delta === 0) return `About the same as last month (${formatRupiah(spend.previousTotal)}).`;
		return `${Math.abs(delta)}% ${delta > 0 ? 'more' : 'less'} than last month (${formatRupiah(spend.previousTotal)}).`;
	});

	type Tone = 'danger' | 'warning' | 'neutral';
	const attention = $derived(
		[
			bills.overdue > 0 && {
				label: `${plural(bills.overdue, 'bill')} overdue`,
				href: '/bills',
				tone: 'danger' as Tone
			},
			tasks.overdue > 0 && {
				label: `${plural(tasks.overdue, 'task')} past due`,
				href: '/tasks',
				tone: 'danger' as Tone
			},
			bills.dueSoon > 0 && {
				label: `${plural(bills.dueSoon, 'bill')} due soon`,
				href: '/bills',
				tone: 'warning' as Tone
			},
			tasks.open > 0 && {
				label: `${plural(tasks.open, 'open task')}`,
				href: '/tasks',
				tone: 'neutral' as Tone
			}
		].filter(Boolean) as Array<{ label: string; href: string; tone: Tone }>
	);

	const dot: Record<Tone, string> = {
		danger: 'bg-destructive',
		warning: 'bg-warning',
		neutral: 'bg-muted-foreground/50'
	};
</script>

<div class="grid gap-4 @3xl/main:grid-cols-[3fr_2fr]">
	<Card.Root>
		<Card.Header>
			<Card.Description>Spent in {month}</Card.Description>
			<Card.Title class="text-3xl font-semibold tabular-nums sm:text-4xl">
				<AnimatedNumber value={spend.total} format={formatRupiah} />
			</Card.Title>
		</Card.Header>
		<Card.Content class="text-ink-2 space-y-1">
			<p>{plural(spend.count, 'transaction')} so far. {comparison}</p>
		</Card.Content>
		<Card.Footer>
			<Button variant="outline" href="/spends">Open spending</Button>
		</Card.Footer>
	</Card.Root>

	<Card.Root>
		<Card.Header>
			<Card.Title>Needs your attention</Card.Title>
		</Card.Header>
		<Card.Content>
			{#if attention.length === 0}
				<p class="text-ink-2 flex items-start gap-2">
					<CircleCheck class="text-success mt-0.5 size-5 shrink-0" aria-hidden="true" />
					Nothing right now. No bill is overdue and no task is past due.
				</p>
			{:else}
				<ul class="-mx-2">
					{#each attention as row (row.label)}
						<li>
							<a
								href={row.href}
								class="hover:bg-muted flex min-h-11 items-center gap-3 rounded-md px-2 transition-colors duration-150"
							>
								<span class="size-2 shrink-0 rounded-full {dot[row.tone]}" aria-hidden="true"
								></span>
								<span class="flex-1 {row.tone === 'neutral' ? 'text-ink-2' : 'font-medium'}"
									>{row.label}</span
								>
								<ChevronRight class="text-muted-foreground size-4" aria-hidden="true" />
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</Card.Content>
	</Card.Root>
</div>
