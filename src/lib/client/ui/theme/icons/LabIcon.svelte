<script lang="ts">
	import type { LucideProps } from '@lucide/svelte';

	type LabIconElement = 'circle' | 'ellipse' | 'line' | 'path' | 'polygon' | 'polyline' | 'rect';
	type LabIconNode = readonly [elementName: LabIconElement, attrs: Record<string, string>];

	type Props = LucideProps & {
		iconNode: readonly LabIconNode[];
	};

	let {
		iconNode,
		color = 'currentColor',
		size = 24,
		width = size,
		height = size,
		strokeWidth = 2,
		absoluteStrokeWidth = false,
		nonScalingStroke = false,
		class: className,
		children,
		...props
	}: Props = $props();

	const hasA11yProp = $derived(
		Boolean(children) ||
			Object.keys(props).some(
				(prop) => prop.startsWith('aria-') || prop === 'role' || prop === 'title'
			)
	);

	const calculatedStrokeWidth = $derived(
		absoluteStrokeWidth ? (Number(strokeWidth) * 24) / Number(width) : strokeWidth
	);

	const elements = $derived(
		iconNode.map(([tag, attrs], index) => {
			const { key, ...restAttrs } = attrs;
			return {
				tag,
				key: key ?? index,
				attrs: nonScalingStroke
					? { 'vector-effect': 'non-scaling-stroke', ...restAttrs }
					: restAttrs
			};
		})
	);
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	{width}
	{height}
	viewBox="0 0 24 24"
	fill="none"
	stroke={color}
	stroke-width={calculatedStrokeWidth}
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden={!hasA11yProp ? 'true' : undefined}
	{...props}
	class={['lucide', 'lucide-icon', className]}>
	{#each elements as { tag, key, attrs } (key)}
		<svelte:element
			this={tag}
			{...attrs} />
	{/each}
	{@render children?.()}
</svg>
