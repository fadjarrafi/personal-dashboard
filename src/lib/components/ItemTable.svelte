<script lang="ts">
	import type { ItemRow } from '$lib/server/items';
	import Star from '@lucide/svelte/icons/star';
	import Pin from '@lucide/svelte/icons/pin';
	import PinOff from '@lucide/svelte/icons/pin-off';
	import Copy from '@lucide/svelte/icons/copy';
	import Check from '@lucide/svelte/icons/check';
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { AnimatedGroup } from '$lib/components/motion';

	let {
		items,
		onRowClick,
		emptyText = 'Nothing here yet.',
		limit,
		moreHref
	}: {
		items: ItemRow[];
		onRowClick: (item: ItemRow) => void;
		emptyText?: string;
		/** Batasi jumlah kartu yang ditampilkan (dipakai di tampilan "Semua" agar section besar tidak mengubur section lain). */
		limit?: number;
		/** Link "Lihat semua" saat item dipotong oleh `limit`. */
		moreHref?: string;
	} = $props();

	let copiedId = $state<number | null>(null);

	const shown = $derived(limit ? items.slice(0, limit) : items);
	const hiddenCount = $derived(limit && items.length > limit ? items.length - limit : 0);

	async function copy(e: Event, item: ItemRow) {
		e.stopPropagation();
		if (!item.body) return;
		try {
			await navigator.clipboard.writeText(item.body);
			copiedId = item.id;
			setTimeout(() => (copiedId = null), 1200);
		} catch {
			// ignore
		}
	}

	function preview(item: ItemRow): string {
		const src = item.body ?? item.url ?? '';
		return src.length > 140 ? src.slice(0, 140) + '…' : src;
	}

	function shortDate(iso: string): string {
		const d = new Date(iso);
		if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
		const sameYear = d.getFullYear() === new Date().getFullYear();
		return d.toLocaleDateString('en-GB', {
			day: 'numeric',
			month: 'short',
			year: sameYear ? undefined : 'numeric'
		});
	}
</script>

{#if items.length === 0}
	<p class="text-muted-foreground rounded-lg border border-dashed px-4 py-6 text-center">
		{emptyText}
	</p>
{:else}
	<AnimatedGroup
		class="grid grid-cols-1 gap-3 @2xl/main:grid-cols-2 @5xl/main:grid-cols-3 @7xl/main:grid-cols-4"
	>
		{#each shown as item (item.id)}
			<article
				class="bg-card hover:border-input group relative flex flex-col rounded-lg border transition-colors duration-150"
			>
				{#if item.type === 'bookmark' && item.previewImageUrl}
					<img
						src={item.previewImageUrl}
						alt=""
						loading="lazy"
						class="bg-well h-auto max-h-72 w-full rounded-t-lg border-b object-contain"
						onerror={(e) => ((e.currentTarget as HTMLImageElement).style.display = 'none')}
					/>
				{/if}

				<div class="flex flex-1 flex-col gap-2 p-4">
					<div class="flex items-start gap-2">
						{#if item.type === 'bookmark' && item.faviconUrl}
							<img
								src={item.faviconUrl}
								alt=""
								loading="lazy"
								width="16"
								height="16"
								class="mt-1 size-4 shrink-0"
								onerror={(e) => ((e.currentTarget as HTMLImageElement).style.display = 'none')}
							/>
						{/if}
						<!-- The title button covers the whole card (after:inset-0), so the
						     card opens on click while the inner links and buttons stay
						     separate, focusable controls. -->
						<h3 class="min-w-0 flex-1 font-semibold">
							<button
								type="button"
								data-focus="custom"
								class="line-clamp-2 text-left after:absolute after:inset-0 after:rounded-lg after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-(--pd-focus)"
								onclick={() => onRowClick(item)}
							>
								{item.title || item.url || preview(item).slice(0, 90) || 'Untitled'}
							</button>
						</h3>
						{#if item.pinned}
							<Star class="text-warning size-4 shrink-0 fill-current" aria-label="Pinned" />
						{/if}
					</div>

					{#if item.body && (item.title || item.url)}
						<p class="text-muted-foreground line-clamp-3 text-sm">{preview(item)}</p>
					{:else if item.type === 'bookmark' && item.url && item.title}
						<p class="text-muted-foreground truncate text-sm">{item.url}</p>
					{/if}

					{#if item.tags.length > 0}
						<div class="relative z-10 mt-auto flex flex-wrap gap-1 pt-1">
							{#each item.tags.slice(0, 3) as tag (tag)}
								<Badge variant="secondary" href="/?tag={encodeURIComponent(tag)}">#{tag}</Badge>
							{/each}
							{#if item.tags.length > 3}
								<Badge variant="outline">+{item.tags.length - 3}</Badge>
							{/if}
						</div>
					{/if}
				</div>

				<footer class="flex items-center gap-1 border-t px-4 py-1.5">
					<time class="text-muted-foreground me-auto text-xs" datetime={item.updatedAt}
						>{shortDate(item.updatedAt)}</time
					>
					<div class="relative z-10 flex items-center gap-0.5">
						{#if item.type === 'snippet' && item.body}
							<Button variant="ghost" size="sm" onclick={(e: MouseEvent) => copy(e, item)}>
								{#if copiedId === item.id}<Check />Copied{:else}<Copy />Copy{/if}
							</Button>
						{/if}
						{#if item.type === 'bookmark' && item.url}
							<Button
								variant="ghost"
								size="sm"
								href={item.url}
								target="_blank"
								rel="noopener noreferrer"
							>
								<ExternalLink />Open<span class="sr-only"> (new tab)</span>
							</Button>
						{/if}
						<form method="post" action="/?/togglePin">
							<input type="hidden" name="id" value={item.id} />
							<Button
								variant="ghost"
								size="icon-sm"
								type="submit"
								aria-label={item.pinned ? 'Unpin' : 'Pin'}
								title={item.pinned ? 'Unpin' : 'Pin'}
							>
								{#if item.pinned}<PinOff />{:else}<Pin />{/if}
							</Button>
						</form>
					</div>
				</footer>
			</article>
		{/each}

		{#if hiddenCount > 0 && moreHref}
			<a
				href={moreHref}
				class="text-ink-2 hover:bg-card hover:text-foreground flex min-h-32 flex-col items-center justify-center gap-1 rounded-lg border border-dashed p-4 text-center transition-colors duration-150"
			>
				<span class="text-lg font-semibold tabular-nums">{hiddenCount} more</span>
				<span class="text-sm">View all</span>
			</a>
		{/if}
	</AnimatedGroup>
{/if}
