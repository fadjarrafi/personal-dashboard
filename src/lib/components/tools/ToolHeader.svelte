<script lang="ts">
	import { tools } from '$lib/tools';
	import { Button } from '$lib/components/ui/button/index.js';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';

	let { slug }: { slug: string } = $props();

	const tool = $derived(tools.find((t) => t.slug === slug));
</script>

<svelte:head><title>{tool?.label ?? 'Dev tools'} · Dev tools</title></svelte:head>

<header class="mb-6 space-y-1 sm:mb-8">
	<Button variant="ghost" size="sm" class="-ms-3 mb-1" href="/tools"><ArrowLeft />Dev tools</Button>
	<h1 class="page-title">{tool?.label}</h1>
	{#if tool}<p class="text-muted-foreground max-w-prose">{tool.description}</p>{/if}
</header>
