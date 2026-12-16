<script lang="ts">
	import { page } from '$app/state';
	import { Button } from '$lib/components/ui/button/index.js';

	const notFound = $derived(page.status === 404);
	const title = $derived(notFound ? 'This page is not here' : 'Something went wrong');
</script>

<svelte:head><title>{title} · Dashboard</title></svelte:head>

<div
	class="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center py-16 text-center"
>
	<p class="text-muted-foreground text-sm font-medium tabular-nums">Error {page.status}</p>
	<h1 class="page-title mt-2">{title}</h1>
	<p class="text-ink-2 mt-3">
		{#if notFound}
			The link may be old, or the item was deleted or archived.
		{:else}
			{page.error?.message ?? 'The server could not finish this request.'} Try again in a moment.
		{/if}
	</p>
	<div class="mt-6 flex flex-wrap justify-center gap-2">
		<Button href="/">Go to home</Button>
		<Button variant="outline" onclick={() => history.back()}>Go back</Button>
	</div>
</div>
