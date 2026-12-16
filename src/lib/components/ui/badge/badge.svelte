<script lang="ts" module>
	import { type VariantProps, tv } from 'tailwind-variants';

	export const badgeVariants = tv({
		base: 'h-6 gap-1 rounded-sm border border-transparent px-2 text-xs font-medium transition-colors duration-150 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:size-3.5! group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap aria-invalid:border-destructive [&>svg]:pointer-events-none',
		variants: {
			variant: {
				default:
					'bg-accent-soft text-accent-soft-foreground [a]:hover:bg-[color-mix(in_oklch,var(--pd-accent-soft),var(--pd-accent)_12%)]',
				secondary: 'bg-muted text-ink-2 [a]:hover:text-foreground',
				destructive: 'bg-danger-soft text-destructive',
				success: 'bg-success-soft text-success',
				warning: 'bg-warning-soft text-warning',
				outline: 'border-border text-ink-2 [a]:hover:bg-muted [a]:hover:text-foreground',
				ghost: 'text-ink-2 hover:bg-muted',
				link: 'text-primary underline-offset-4 hover:underline'
			}
		},
		defaultVariants: {
			variant: 'default'
		}
	});

	export type BadgeVariant = VariantProps<typeof badgeVariants>['variant'];
</script>

<script lang="ts">
	import { cn, type WithElementRef } from '$lib/utils.js';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	let {
		ref = $bindable(null),
		href,
		class: className,
		variant = 'default',
		children,
		...restProps
	}: WithElementRef<HTMLAnchorAttributes> & {
		variant?: BadgeVariant;
	} = $props();
</script>

<svelte:element
	this={href ? 'a' : 'span'}
	bind:this={ref}
	data-slot="badge"
	{href}
	class={cn(badgeVariants({ variant }), className)}
	{...restProps}
>
	{@render children?.()}
</svelte:element>
