<script lang="ts">
	import { formatRupiah } from '$lib/format';
	import ChartData from './ChartData.svelte';

	interface MonthlyPoint {
		month: string; // YYYY-MM
		total: number;
	}

	let {
		data,
		currentMonth
	}: {
		data: MonthlyPoint[];
		currentMonth: string; // YYYY-MM
	} = $props();

	const max = $derived(Math.max(1, ...data.map((d) => d.total)));
	const avg = $derived(
		data.length === 0 ? 0 : Math.round(data.reduce((s, d) => s + d.total, 0) / data.length)
	);

	// Layout SVG dalam viewBox 100x40 unit → scale otomatis ke lebar container.
	const H = 40;
	const W = 100;
	const PAD_TOP = 3;
	const PAD_BOTTOM = 5;
	const PAD_X = 1;
	const chartH = $derived(H - PAD_TOP - PAD_BOTTOM);
	const barW = $derived((W - PAD_X * 2) / Math.max(1, data.length));
	const barGap = $derived(barW * 0.25);

	let hoverIdx = $state<number | null>(null);
	const active = $derived(hoverIdx !== null ? data[hoverIdx] : null);

	function labelMonth(ym: string): string {
		const [y, m] = ym.split('-').map(Number);
		return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });
	}

	function shortMonth(ym: string): string {
		const [y, m] = ym.split('-').map(Number);
		return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'short' });
	}
</script>

<figure class="bg-card rounded-lg border p-4">
	<figcaption class="mb-2 flex items-baseline justify-between gap-2 text-sm">
		<span class="section-label">Monthly spending</span>
		<span class="text-muted-foreground" aria-hidden="true">
			{#if active}
				<span class="tabular-nums">{formatRupiah(active.total)}</span>
				<span class="ml-1">· {labelMonth(active.month)}</span>
			{:else if avg > 0}
				<span>average</span>
				<span class="tabular-nums">{formatRupiah(avg)}/month</span>
			{/if}
		</span>
	</figcaption>

	<svg
		viewBox="0 0 {W} {H}"
		preserveAspectRatio="none"
		aria-hidden="true"
		class="block h-32 w-full sm:h-40"
		onmouseleave={() => (hoverIdx = null)}
	>
		<!-- Baseline -->
		<line
			x1={PAD_X}
			y1={H - PAD_BOTTOM}
			x2={W - PAD_X}
			y2={H - PAD_BOTTOM}
			stroke="currentColor"
			stroke-width="0.15"
			opacity="0.2"
		/>

		<!-- Bar per bulan -->
		{#each data as d, i (d.month)}
			{@const x = PAD_X + i * barW + barGap / 2}
			{@const w = Math.max(0.3, barW - barGap)}
			{@const h = d.total === 0 ? 0.4 : (d.total / max) * chartH}
			{@const y = H - PAD_BOTTOM - h}
			{@const isEmpty = d.total === 0}
			{@const isActive = hoverIdx === i}
			{@const isCurrent = d.month === currentMonth}
			<rect
				{x}
				{y}
				width={w}
				height={h}
				fill="currentColor"
				class={isCurrent
					? 'text-primary'
					: isActive
						? 'text-primary/70'
						: isEmpty
							? 'text-foreground/10'
							: 'text-foreground/35'}
			/>
			<!-- Tap-friendly hitbox penuh tinggi -->
			<rect
				{x}
				y={PAD_TOP}
				width={w + barGap}
				height={chartH}
				fill="transparent"
				onmouseenter={() => (hoverIdx = i)}
				onclick={() => (hoverIdx = hoverIdx === i ? null : i)}
				role="presentation"
			>
				<title>{labelMonth(d.month)}: {formatRupiah(d.total)}</title>
			</rect>
		{/each}

		<!-- Penanda bulan berjalan: independen dari warna hover, supaya tidak ambigu saat
		     bar lain sedang di-hover (keduanya jadi full accent bersamaan). -->
		{#each data as d, i (d.month + '-current')}
			{#if d.month === currentMonth}
				{@const x = PAD_X + i * barW + barW / 2}
				<circle
					cx={x}
					cy={H - PAD_BOTTOM + 0.9}
					r="0.55"
					fill="currentColor"
					class="text-primary"
				/>
			{/if}
		{/each}

		<!-- Label X (bulan) -->
		{#each data as d, i (d.month + '-tick')}
			{@const x = PAD_X + i * barW + barW / 2}
			<text
				{x}
				y={H - 0.5}
				text-anchor="middle"
				fill="currentColor"
				opacity={d.month === currentMonth ? '0.9' : '0.5'}
				font-size="2.4"
				class="font-mono"
			>
				{shortMonth(d.month)}
			</text>
		{/each}
	</svg>

	<ChartData
		rows={data.map((d) => ({ label: labelMonth(d.month), total: d.total }))}
		labelHeading="Month"
		unit="month"
	/>

	{#if avg === 0}
		<div class="text-muted-foreground mt-2 text-center text-sm">No spending yet.</div>
	{/if}
</figure>
