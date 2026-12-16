<script lang="ts">
	import Search from '@lucide/svelte/icons/search';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import ThemeToggle from './ThemeToggle.svelte';

	let { onSearch }: { onSearch: () => void } = $props();
</script>

<header
	class="bg-background safe-top sticky top-0 z-20 flex h-(--header-height) shrink-0 items-center border-b [view-transition-name:header]"
>
	<div class="flex w-full items-center gap-2 px-3 sm:px-5 lg:px-8">
		<Sidebar.Trigger class="-ms-1 hidden md:inline-flex" />
		<a
			href="/"
			class="-ms-2 flex size-11 items-center justify-center rounded-md md:hidden"
			aria-label="Dashboard home"
		>
			<img src="/icons/icon.svg" alt="" width="28" height="28" class="size-7" />
		</a>
		<div class="ms-auto flex items-center gap-1 sm:gap-2">
			<Button
				variant="outline"
				class="text-muted-foreground min-w-11 justify-start gap-2 px-3 sm:w-64"
				aria-label="Search and commands (Ctrl+K)"
				onclick={onSearch}
			>
				<Search />
				<span class="hidden sm:inline">Search or jump to…</span>
				<kbd
					class="bg-muted text-muted-foreground ms-auto hidden rounded-sm px-1.5 py-0.5 text-xs sm:inline"
				>
					Ctrl K
				</kbd>
			</Button>
			<ThemeToggle />
		</div>
	</div>
</header>
