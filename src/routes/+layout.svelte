<script lang="ts">
	import '../app.css';
	import { untrack } from 'svelte';
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import AppSidebar from '$lib/components/app-sidebar.svelte';
	import SiteHeader from '$lib/components/site-header.svelte';
	import BottomNav from '$lib/components/BottomNav.svelte';
	import Toast from '$lib/components/Toast.svelte';
	import Shortcuts from '$lib/components/Shortcuts.svelte';
	import CommandPalette from '$lib/components/CommandPalette.svelte';
	import { prefersReducedMotion } from '$lib/components/motion/reduced';
	import { theme } from '$lib/theme.svelte';
	import type { LayoutData } from './$types';

	let { data, children }: { data: LayoutData; children: any } = $props();

	// Board editor (/boards/{id}) is a full-bleed canvas: no padding, no width cap.
	const bleed = $derived(/^\/boards\/[^/]+/.test(page.url.pathname));

	let palette = $state<CommandPalette>();
	// Hanya nilai awal dari cookie; setelah itu Sidebar.Provider mengelola state + cookie.
	let sidebarOpen = $state(untrack(() => data.sidebarOpen));

	$effect(() => theme.init());

	// Short cross-fade of the content area between pages (styles in app.css).
	// Skipped where unsupported, for same-page navigations, and for reduced motion.
	onNavigate((navigation) => {
		if (!document.startViewTransition || prefersReducedMotion()) return;
		if (navigation.from?.url.pathname === navigation.to?.url.pathname) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<Toast flash={data.flash} />

<a href="#main" class="skip-link">Skip to content</a>

{#if data.user}
	<Shortcuts />
	<CommandPalette bind:this={palette} />

	<Sidebar.Provider
		bind:open={sidebarOpen}
		style="--sidebar-width: 16.5rem; --header-height: 4rem;"
	>
		<AppSidebar email={data.user.email} />
		<Sidebar.Inset class="min-w-0">
			<SiteHeader onSearch={() => palette?.open()} />
			<main
				id="main"
				tabindex="-1"
				class={[
					'@container/main flex flex-1 flex-col [view-transition-name:page] focus:outline-none',
					bleed
						? 'min-h-0 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0'
						: 'mx-auto w-full max-w-7xl px-4 pt-6 pb-28 sm:px-6 md:pb-12 lg:px-10 lg:pt-8'
				]}
			>
				{@render children()}
			</main>
		</Sidebar.Inset>
		<BottomNav />
	</Sidebar.Provider>
{:else}
	<main id="main" tabindex="-1" class="focus:outline-none">
		{@render children()}
	</main>
{/if}
