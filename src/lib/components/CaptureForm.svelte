<script lang="ts">
	import { enhance } from '$app/forms';
	import { LANGUAGES } from '$lib/languages';
	import * as Tabs from '$lib/components/ui/tabs/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Textarea } from '$lib/components/ui/textarea/index.js';
	import { NativeSelect } from '$lib/components/ui/native-select/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Label } from '$lib/components/ui/label/index.js';

	let { tags = [] }: { tags?: string[] } = $props();

	type CaptureType = 'note' | 'bookmark' | 'snippet';
	let type = $state<CaptureType>('note');
	let form: HTMLFormElement | undefined;
	let faviconInput: HTMLInputElement | undefined = $state();
	let previewImageInput: HTMLInputElement | undefined = $state();
	let noteBody = $state('');
	let draftRestored = $state(false);
	let noteEl = $state<HTMLTextAreaElement | null>(null);

	const DRAFT_KEY = 'dashboard:draft:note';

	$effect(() => {
		if (typeof localStorage === 'undefined') return;
		if (type !== 'note' || draftRestored) return;
		const saved = localStorage.getItem(DRAFT_KEY) ?? '';
		if (saved) noteBody = saved;
		draftRestored = true;
	});

	let saveTimer: ReturnType<typeof setTimeout> | undefined;
	$effect(() => {
		if (typeof localStorage === 'undefined') return;
		if (type !== 'note') return;
		const current = noteBody;
		if (saveTimer) clearTimeout(saveTimer);
		saveTimer = setTimeout(() => {
			if (current.trim().length === 0) localStorage.removeItem(DRAFT_KEY);
			else localStorage.setItem(DRAFT_KEY, current);
		}, 300);
	});

	function clearDraft() {
		noteBody = '';
		if (typeof localStorage !== 'undefined') localStorage.removeItem(DRAFT_KEY);
	}

	async function autofillMeta(input: HTMLInputElement) {
		const url = input.value.trim();
		if (!url || !/^https?:\/\//i.test(url)) return;
		try {
			const res = await fetch('/api/bookmarks/fetch-meta', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ url })
			});
			if (!res.ok) return;
			const { title, faviconUrl, previewImageUrl } = await res.json();
			const titleInput = form?.querySelector<HTMLInputElement>('input[name="title"]');
			if (titleInput && !titleInput.value && title) titleInput.value = title;
			// faviconUrl/previewImageUrl tak punya UI sendiri (selalu auto) - timpa
			// tanpa syarat, termasuk mengosongkan, supaya ganti URL tak menyisakan
			// gambar dari URL sebelumnya.
			if (faviconInput) faviconInput.value = faviconUrl ?? '';
			if (previewImageInput) previewImageInput.value = previewImageUrl ?? '';
		} catch {
			// best-effort; abaikan
		}
	}
</script>

<form
	id="capture-form"
	bind:this={form}
	method="post"
	action="?/create"
	use:enhance={() =>
		async ({ update, result }) => {
			await update({ reset: true });
			if (result.type === 'success') clearDraft();
		}}
	class="bg-card flex flex-col gap-4 rounded-lg border p-4 sm:p-5"
	aria-labelledby="capture-heading"
>
	<div class="flex flex-wrap items-center justify-between gap-3">
		<h2 id="capture-heading" class="section-label text-base">Quick capture</h2>
		<Tabs.Root bind:value={type}>
			<Tabs.List aria-label="What are you saving?">
				{#each ['note', 'bookmark', 'snippet'] as t (t)}
					<Tabs.Trigger value={t} class="px-3 capitalize">{t}</Tabs.Trigger>
				{/each}
			</Tabs.List>
		</Tabs.Root>
	</div>
	<input type="hidden" name="type" value={type} />

	{#if type === 'bookmark'}
		<div class="grid gap-3 sm:grid-cols-2">
			<div class="space-y-1.5">
				<Label for="capture-url">Link</Label>
				<Input
					id="capture-url"
					name="url"
					type="url"
					inputmode="url"
					placeholder="https://"
					required
					onblur={(e) => autofillMeta(e.currentTarget as HTMLInputElement)}
				/>
			</div>
			<div class="space-y-1.5">
				<Label for="capture-title"
					>Title <span class="text-muted-foreground font-normal">(filled in for you)</span></Label
				>
				<Input id="capture-title" name="title" />
			</div>
		</div>
		<input type="hidden" name="faviconUrl" bind:this={faviconInput} />
		<input type="hidden" name="previewImageUrl" bind:this={previewImageInput} />
		<div class="space-y-1.5">
			<Label for="capture-body"
				>Why it matters <span class="text-muted-foreground font-normal">(optional)</span></Label
			>
			<Textarea id="capture-body" name="body" rows={2} />
		</div>
	{:else if type === 'snippet'}
		<div class="grid gap-3 sm:grid-cols-[1fr_14rem]">
			<div class="space-y-1.5">
				<Label for="capture-title">Title</Label>
				<Input id="capture-title" name="title" />
			</div>
			<div class="space-y-1.5">
				<Label for="capture-language">Language</Label>
				<NativeSelect id="capture-language" name="language" class="w-full">
					<option value="">Not set</option>
					{#each LANGUAGES as lang (lang)}
						<option value={lang}>{lang}</option>
					{/each}
				</NativeSelect>
			</div>
		</div>
		<div class="space-y-1.5">
			<Label for="capture-body">Code</Label>
			<Textarea
				id="capture-body"
				class="bg-well font-mono text-sm"
				name="body"
				rows={6}
				spellcheck={false}
				required
			/>
		</div>
	{:else}
		<div class="space-y-1.5">
			<Label for="capture-body" class="sr-only">Note</Label>
			<Textarea
				id="capture-body"
				bind:ref={noteEl}
				name="body"
				rows={3}
				placeholder="What's on your mind? Your draft is kept until you save."
				required
				bind:value={noteBody}
			/>
		</div>
	{/if}

	<div class="flex flex-wrap items-end gap-3">
		<div class="min-w-48 flex-1 space-y-1.5">
			<Label for="capture-tags"
				>Tags <span class="text-muted-foreground font-normal">(comma separated)</span></Label
			>
			<Input id="capture-tags" name="tags" list="known-tags" autocomplete="off" />
		</div>
		<Button class="w-full sm:w-auto sm:min-w-28" type="submit">Save {type}</Button>
	</div>

	<datalist id="known-tags">
		{#each tags as t (t)}
			<option value={t}></option>
		{/each}
	</datalist>
</form>
