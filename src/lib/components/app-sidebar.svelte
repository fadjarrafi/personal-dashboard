<script lang="ts">
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import { navSections } from '$lib/nav';
	import NavMain from './nav-main.svelte';
	import NavUser from './nav-user.svelte';
	import type { ComponentProps } from 'svelte';

	let { email, ...restProps }: { email: string } & ComponentProps<typeof Sidebar.Root> = $props();
</script>

<Sidebar.Root collapsible="icon" class="[view-transition-name:sidebar]" {...restProps}>
	<nav aria-label="Main" class="flex min-h-0 flex-1 flex-col">
		<Sidebar.Header class="px-3 pt-4">
			<Sidebar.Menu>
				<Sidebar.MenuItem>
					<Sidebar.MenuButton size="lg" class="group-data-[collapsible=icon]:p-0!">
						{#snippet child({ props })}
							<a href="/" {...props}>
								<img src="/icons/icon.svg" alt="" width="32" height="32" class="size-8 shrink-0" />
								<span class="grid leading-tight">
									<span class="text-foreground text-base font-semibold">Dashboard</span>
									<span class="text-muted-foreground text-xs">Personal workspace</span>
								</span>
							</a>
						{/snippet}
					</Sidebar.MenuButton>
				</Sidebar.MenuItem>
			</Sidebar.Menu>
		</Sidebar.Header>
		<Sidebar.Content class="px-1">
			<NavMain sections={navSections} />
		</Sidebar.Content>
		<Sidebar.Footer class="border-t p-3">
			<NavUser {email} />
		</Sidebar.Footer>
	</nav>
	<Sidebar.Rail />
</Sidebar.Root>
