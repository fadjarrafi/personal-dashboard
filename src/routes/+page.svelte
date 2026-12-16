<script lang="ts">
	import type { ActionData, PageData } from './$types';
	import CaptureForm from '$lib/components/CaptureForm.svelte';
	import ItemTable from '$lib/components/ItemTable.svelte';
	import ItemDetailModal from '$lib/components/ItemDetailModal.svelte';
	import TodayOverview from '$lib/components/TodayOverview.svelte';
	import ChartAreaInteractive from '$lib/components/chart-area-interactive.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import X from '@lucide/svelte/icons/x';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Switch } from '$lib/components/ui/switch/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import Search from '@lucide/svelte/icons/search';
	import type { ItemRow, ItemType } from '$lib/server/items';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	// Batas kartu per section di tampilan "Semua" — cegah satu tipe yang besar
	// (mis. Bookmark) mengubur section lain di bawahnya.
	const SECTION_CAP = 6;

	// svelte-ignore state_referenced_locally
	let q = $state(data.filters.q ?? '');
	let selected = $state<ItemRow | null>(null);
	let groupByTag = $state(false);

	interface TagBucket {
		key: string;
		label: string;
		rows: ItemRow[];
	}

	function bucketByTag(rows: ItemRow[]): TagBucket[] {
		const byTag = new Map<string, ItemRow[]>();
		const untagged: ItemRow[] = [];
		for (const row of rows) {
			if (row.tags.length === 0) {
				untagged.push(row);
				continue;
			}
			for (const tag of row.tags) {
				if (!byTag.has(tag)) byTag.set(tag, []);
				byTag.get(tag)!.push(row);
			}
		}
		const buckets = Array.from(byTag.entries())
			.sort(([a], [b]) => a.localeCompare(b))
			.map(([tag, tagRows]) => ({ key: tag, label: `#${tag}`, rows: tagRows }));
		if (untagged.length > 0)
			buckets.push({ key: '__untagged__', label: 'Untagged', rows: untagged });
		return buckets;
	}

	const bookmarks = $derived(data.items.filter((i) => i.type === 'bookmark'));
	const notes = $derived(data.items.filter((i) => i.type === 'note'));
	const snippets = $derived(data.items.filter((i) => i.type === 'snippet'));

	const sections: Array<{
		key: ItemType;
		label: string;
		dot: string;
		rows: ItemRow[];
	}> = $derived([
		{ key: 'bookmark', label: 'Bookmark', dot: 'text-cat-bookmark', rows: bookmarks },
		{ key: 'note', label: 'Note', dot: 'text-cat-note', rows: notes },
		{ key: 'snippet', label: 'Snippet', dot: 'text-cat-snippet', rows: snippets }
	]);

	const typeTitles: Record<ItemType, string> = {
		bookmark: 'Bookmarks',
		note: 'Notes',
		snippet: 'Snippets'
	};

	const hour = new Date().getHours();
	const greeting =
		hour < 11
			? 'Good morning'
			: hour < 15
				? 'Good afternoon'
				: hour < 19
					? 'Good evening'
					: 'Good night';
	const today = new Date().toLocaleDateString('en-GB', {
		weekday: 'long',
		day: 'numeric',
		month: 'long'
	});

	const header = $derived.by(() => {
		if (data.filters.q)
			return {
				title: `Results for "${data.filters.q}"`,
				description: `${data.items.length} matching item${data.items.length === 1 ? '' : 's'}.`
			};
		if (data.filters.tag)
			return { title: `#${data.filters.tag}`, description: 'Everything tagged with this.' };
		if (data.filters.type)
			return { title: typeTitles[data.filters.type as ItemType], description: undefined };
		return { title: greeting, description: today };
	});

	const shownSections = $derived(
		data.filters.type ? sections.filter((s) => s.key === data.filters.type) : sections
	);

	function selectItem(item: ItemRow) {
		selected = item;
	}
	function closeModal() {
		selected = null;
	}
</script>

<PageHeader title={header.title} description={header.description} />

{#if data.overview}
	<section aria-label="Overview" class="mb-10 space-y-4">
		<TodayOverview
			spend={data.overview.spend}
			bills={data.overview.bills}
			stickies={data.overview.stickies}
		/>
		<ChartAreaInteractive daily={data.overview.daily} />
	</section>
{/if}

<div class="space-y-8">
	<div>
		<CaptureForm tags={data.tags} />
		{#if form && 'error' in form && form.error}
			<p role="alert" class="bg-danger-soft text-destructive mt-2 rounded-md px-3 py-2 text-sm">
				{form.error}
			</p>
		{/if}
	</div>

	<section aria-labelledby="catalog-heading" class="space-y-5">
		<div class="flex flex-wrap items-center justify-between gap-3">
			<h2 id="catalog-heading" class="text-lg font-semibold">
				{data.filters.type || data.filters.q || data.filters.tag ? 'Items' : 'Your catalog'}
			</h2>
			<form method="get" role="search" class="flex w-full gap-2 sm:w-auto">
				{#if data.filters.type}<input type="hidden" name="type" value={data.filters.type} />{/if}
				{#if data.filters.tag}<input type="hidden" name="tag" value={data.filters.tag} />{/if}
				<label for="global-search" class="sr-only">Search items</label>
				<div class="relative min-w-0 flex-1 sm:w-80">
					<Search
						class="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
						aria-hidden="true"
					/>
					<Input
						id="global-search"
						type="search"
						class="ps-9"
						name="q"
						bind:value={q}
						placeholder="Search titles, text, links"
						autocomplete="off"
						enterkeyhint="search"
					/>
				</div>
				<Button type="submit" variant="outline">Search</Button>
			</form>
		</div>

		{#if data.filters.tag || data.filters.q}
			<div class="flex flex-wrap items-center gap-2">
				{#if data.filters.tag}
					<a
						class="chip chip-active"
						href="/{data.filters.type ? `?type=${data.filters.type}` : ''}"
					>
						#{data.filters.tag}<X class="size-3.5" aria-hidden="true" /><span class="sr-only"
							>Remove tag filter</span
						>
					</a>
				{/if}
				{#if data.filters.q}
					<a
						class="chip chip-active"
						href="/{data.filters.type ? `?type=${data.filters.type}` : ''}"
					>
						"{data.filters.q}"<X class="size-3.5" aria-hidden="true" /><span class="sr-only"
							>Clear search</span
						>
					</a>
				{/if}
			</div>
		{/if}

		{#each shownSections as section (section.key)}
			<div class="space-y-3">
				<header class="flex items-center justify-between gap-3">
					<h3 class="flex items-center gap-2 font-semibold">
						<span class="cat-dot {section.dot}" aria-hidden="true"></span>
						{typeTitles[section.key]}
						<span class="text-muted-foreground text-sm font-normal tabular-nums"
							>{section.rows.length}</span
						>
					</h3>
					{#if !data.filters.type}
						{#if section.rows.length > 0}
							<a
								class="text-primary -mx-2 inline-flex min-h-10 items-center rounded-md px-2 text-sm font-medium hover:underline pointer-coarse:min-h-11"
								href="/?type={section.key}"
							>
								See all<span class="sr-only"> {typeTitles[section.key].toLowerCase()}</span>
							</a>
						{/if}
					{:else}
						<div class="flex items-center gap-2">
							<Label for="group-by-tag" class="text-ink-2 font-normal">Group by tag</Label>
							<Switch id="group-by-tag" bind:checked={groupByTag} />
						</div>
					{/if}
				</header>

				{#if data.filters.type && groupByTag}
					{#each bucketByTag(section.rows) as bucket (bucket.key)}
						<div class="space-y-2">
							<h4 class="text-ink-2 text-sm font-semibold">
								{bucket.label}
								<span class="text-muted-foreground font-normal">({bucket.rows.length})</span>
							</h4>
							<ItemTable items={bucket.rows} onRowClick={selectItem} />
						</div>
					{/each}
				{:else}
					<ItemTable
						items={section.rows}
						onRowClick={selectItem}
						emptyText={data.filters.q || data.filters.tag
							? `No ${typeTitles[section.key].toLowerCase()} match.`
							: `No ${typeTitles[section.key].toLowerCase()} yet. Use Quick capture above to add one.`}
						limit={data.filters.type ? undefined : SECTION_CAP}
						moreHref="/?type={section.key}"
					/>
				{/if}
			</div>
		{/each}
	</section>
</div>

<ItemDetailModal item={selected} tags={data.tags} onClose={closeModal} />
