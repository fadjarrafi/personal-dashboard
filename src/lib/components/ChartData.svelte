<script lang="ts">
	import { formatRupiah } from '$lib/format';

	// Text alternative for a chart: a one-line summary for screen readers and a
	// collapsible table with every value, so nothing is only reachable by hover.
	let {
		rows,
		labelHeading,
		unit
	}: {
		rows: Array<{ label: string; total: number }>;
		labelHeading: string; // e.g. "Day", "Month", "Week ending"
		unit: string; // e.g. "day", "month", "week"
	} = $props();

	const shown = $derived(rows.filter((r) => r.total > 0));
	const total = $derived(rows.reduce((s, r) => s + r.total, 0));
	const top = $derived(
		shown.reduce<(typeof rows)[number] | null>((a, r) => (!a || r.total > a.total ? r : a), null)
	);
</script>

<p class="sr-only">
	{#if top}
		Total {formatRupiah(total)}. Highest {unit}: {top.label}, {formatRupiah(top.total)}.
	{:else}
		No spending in this period.
	{/if}
</p>
{#if shown.length > 0}
	<details class="group mt-3 text-sm">
		<summary
			class="text-muted-foreground hover:text-foreground -mx-2 inline-flex min-h-10 cursor-pointer items-center rounded-md px-2 select-none pointer-coarse:min-h-11"
		>
			<span class="group-open:hidden">Show values</span>
			<span class="hidden group-open:inline">Hide values</span>
		</summary>
		<table class="mt-2 w-full border-collapse">
			<thead>
				<tr class="text-muted-foreground border-b text-left">
					<th scope="col" class="py-1.5 font-medium">{labelHeading}</th>
					<th scope="col" class="py-1.5 text-right font-medium">Spent</th>
				</tr>
			</thead>
			<tbody>
				{#each shown as r (r.label)}
					<tr class="border-b last:border-0">
						<th scope="row" class="py-1.5 text-left font-normal">{r.label}</th>
						<td class="py-1.5 text-right tabular-nums">{formatRupiah(r.total)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</details>
{/if}
