<script lang="ts">
	import PageHeader from '$lib/components/PageHeader.svelte';
	import { tools } from '$lib/tools';
	import { AnimatedGroup } from '$lib/components/motion';
</script>

<PageHeader
	title="Dev tools"
	description="Small utilities that run in your browser. Nothing you paste is sent to the server."
/>

<AnimatedGroup class="grid gap-3 @2xl/main:grid-cols-2 @5xl/main:grid-cols-3">
	{#each tools as t (t.slug)}
		<a
			href="/tools/{t.slug}"
			class="bg-card hover:border-input group block h-full rounded-lg border p-4 transition-colors duration-150"
		>
			<span class="block font-semibold group-hover:underline">{t.label}</span>
			<span class="text-muted-foreground mt-1 block text-sm">{t.description}</span>
		</a>
	{/each}
</AnimatedGroup>
