<script lang="ts">
	// Mobile/PWA navigation: the four places used most, one tap away, plus
	// "More" which opens the full sidebar sheet. Hidden from md up.
	import Menu from '@lucide/svelte/icons/menu';
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import { tabLinks } from '$lib/nav';

	const sidebar = Sidebar.useSidebar();
	// Close the "More" sheet once any navigation lands, whichever link started it.
	afterNavigate(() => sidebar.setOpenMobile(false));
	const anyTabActive = $derived(tabLinks.some((l) => l.match(page.url)));
</script>

<nav
	aria-label="Quick links"
	class="bg-sidebar safe-bottom fixed inset-x-0 bottom-0 z-30 border-t [view-transition-name:bottom-nav] md:hidden"
>
	<ul class="mx-auto grid max-w-lg grid-cols-5">
		{#each tabLinks as link (link.href)}
			{@const active = link.match(page.url)}
			<li>
				<a
					href={link.href}
					aria-current={active ? 'page' : undefined}
					class="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs transition-colors duration-150 {active
						? 'text-primary font-semibold'
						: 'text-muted-foreground hover:text-foreground'}"
				>
					<span
						class="flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-150 {active
							? 'bg-accent-soft'
							: ''}"
					>
						<link.icon class="size-5" aria-hidden="true" />
					</span>
					{link.tab}
				</a>
			</li>
		{/each}
		<li>
			<button
				type="button"
				class="flex min-h-14 w-full flex-col items-center justify-center gap-0.5 text-xs transition-colors duration-150 {anyTabActive
					? 'text-muted-foreground hover:text-foreground'
					: 'text-primary font-semibold'}"
				aria-label="More pages"
				aria-haspopup="dialog"
				onclick={() => sidebar.setOpenMobile(true)}
			>
				<span
					class="flex h-7 w-12 items-center justify-center rounded-full {anyTabActive
						? ''
						: 'bg-accent-soft'}"
				>
					<Menu class="size-5" aria-hidden="true" />
				</span>
				More
			</button>
		</li>
	</ul>
</nav>
