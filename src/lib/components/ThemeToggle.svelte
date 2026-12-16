<script lang="ts">
	import Sun from '@lucide/svelte/icons/sun';
	import Moon from '@lucide/svelte/icons/moon';
	import Monitor from '@lucide/svelte/icons/monitor';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { theme, type ThemePref } from '$lib/theme.svelte';

	const options: Array<{ value: ThemePref; label: string; icon: typeof Sun }> = [
		{ value: 'light', label: 'Light', icon: Sun },
		{ value: 'dark', label: 'Dark', icon: Moon },
		{ value: 'system', label: 'Match device', icon: Monitor }
	];

	const current = $derived(options.find((o) => o.value === theme.pref) ?? options[2]);
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger>
		{#snippet child({ props })}
			<Button {...props} variant="ghost" size="icon" aria-label="Theme: {current.label}">
				<current.icon />
			</Button>
		{/snippet}
	</DropdownMenu.Trigger>
	<DropdownMenu.Content align="end" class="min-w-44">
		<DropdownMenu.Label>Theme</DropdownMenu.Label>
		<DropdownMenu.RadioGroup value={theme.pref} onValueChange={(v) => theme.set(v as ThemePref)}>
			{#each options as opt (opt.value)}
				<DropdownMenu.RadioItem value={opt.value}>
					<opt.icon />
					{opt.label}
				</DropdownMenu.RadioItem>
			{/each}
		</DropdownMenu.RadioGroup>
	</DropdownMenu.Content>
</DropdownMenu.Root>
