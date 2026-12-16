<script lang="ts">
	// The one page intro every app page uses: an h1, an optional sentence that
	// says what the page is for, and optional actions on the right.
	import type { Snippet } from 'svelte';

	let {
		title,
		description,
		actions,
		back
	}: {
		title: string;
		description?: string;
		actions?: Snippet;
		/** Optional "back to" link shown above the title on detail pages. */
		back?: Snippet;
	} = $props();
</script>

<svelte:head><title>{title} · Dashboard</title></svelte:head>

<header class="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 sm:mb-8">
	<div class="min-w-0 space-y-1">
		{#if back}<div class="-ms-3 mb-1">{@render back()}</div>{/if}
		<h1 class="page-title">{title}</h1>
		{#if description}
			<p class="text-muted-foreground max-w-prose">{description}</p>
		{/if}
	</div>
	{#if actions}
		<div class="flex flex-wrap items-center gap-2">{@render actions()}</div>
	{/if}
</header>
