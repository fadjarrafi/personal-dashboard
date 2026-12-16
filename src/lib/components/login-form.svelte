<script lang="ts">
	import { enhance } from '$app/forms';
	import Eye from '@lucide/svelte/icons/eye';
	import EyeOff from '@lucide/svelte/icons/eye-off';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Spinner } from '$lib/components/ui/spinner/index.js';
	import { cn } from '$lib/utils.js';

	// View only — the SvelteKit action in routes/login/+page.server.ts does the work.
	let {
		email = '',
		error = null,
		class: className
	}: { email?: string; error?: string | null; class?: string } = $props();

	const id = $props.id();
	let submitting = $state(false);
	let showPassword = $state(false);
</script>

<form
	method="post"
	class={cn('flex flex-col gap-5', className)}
	use:enhance={() => {
		submitting = true;
		return async ({ update }) => {
			await update({ reset: false });
			submitting = false;
		};
	}}
>
	<div class="space-y-2">
		<Label for="email-{id}">Email</Label>
		<Input
			id="email-{id}"
			type="email"
			name="email"
			autocomplete="email"
			value={email}
			required
			aria-invalid={error ? true : undefined}
			aria-describedby={error ? `error-${id}` : undefined}
		/>
	</div>
	<div class="space-y-2">
		<Label for="password-{id}">Password</Label>
		<div class="relative">
			<Input
				id="password-{id}"
				type={showPassword ? 'text' : 'password'}
				name="password"
				autocomplete="current-password"
				class="pe-12"
				required
				aria-invalid={error ? true : undefined}
				aria-describedby={error ? `error-${id}` : undefined}
			/>
			<Button
				variant="ghost"
				size="icon-sm"
				class="absolute end-1 top-1/2 -translate-y-1/2"
				aria-label={showPassword ? 'Hide password' : 'Show password'}
				aria-pressed={showPassword}
				onclick={() => (showPassword = !showPassword)}
			>
				{#if showPassword}<EyeOff />{:else}<Eye />{/if}
			</Button>
		</div>
	</div>
	{#if error}
		<p
			id="error-{id}"
			role="alert"
			class="bg-danger-soft text-destructive rounded-md px-3 py-2 text-sm"
		>
			{error}
		</p>
	{/if}
	<Button type="submit" size="lg" class="w-full" disabled={submitting}>
		{#if submitting}<Spinner />Logging in…{:else}Log in{/if}
	</Button>
</form>
