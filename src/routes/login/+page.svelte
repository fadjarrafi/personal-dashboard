<script lang="ts">
	import LoginForm from '$lib/components/login-form.svelte';
	import { Transition } from '$lib/components/motion';
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();
</script>

<svelte:head><title>Log in · Dashboard</title></svelte:head>

<div class="safe-top safe-bottom flex min-h-svh flex-col items-center justify-center px-5 py-10">
	<Transition class="w-full max-w-sm">
		<div class="mb-8 flex flex-col items-center gap-3 text-center">
			<img src="/icons/icon.svg" alt="" width="48" height="48" class="size-12" />
			<div class="space-y-1">
				<h1 class="text-2xl font-semibold">Welcome back</h1>
				<p class="text-muted-foreground">Log in to open your dashboard.</p>
			</div>
		</div>
		<div class="bg-card rounded-lg border p-6 sm:p-7">
			<LoginForm email={form?.email ?? ''} error={form?.error ?? null} />
		</div>
	</Transition>
</div>
