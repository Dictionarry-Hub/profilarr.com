<script
	lang="ts"
	generics="T extends Record<string, unknown>">
	import Card from '#lib/client/ui/card/Card.svelte';
	import Table from '#lib/client/ui/table/Table.svelte';
	import type { Snippet } from 'svelte';
	import type { Column } from '#lib/client/ui/table/types.ts';

	interface Props {
		data: T[];
		columns?: Column<T>[];
		view?: 'adaptive' | 'cards';
		/** Markdown export format. Code rows carry title, language, code, and optional description. */
		markdown?: 'table' | 'code';
		href?: (row: T) => string | undefined;
		cell?: Snippet<[row: T, column: Column<T>]>;
		card: Snippet<[row: T]>;
		expanded?: Snippet<[row: T]>;
		/** Full-width last row of the table, and below the cards. */
		footer?: Snippet;
	}

	// Nothing here reads `markdown`: componentsToMarkdown takes it from the page
	// source when it builds the Markdown mirror.
	// eslint-disable-next-line svelte/no-unused-props
	let {
		data,
		columns = [],
		view = 'adaptive',
		href,
		cell,
		card,
		expanded,
		footer
	}: Props = $props();
</script>

{#if view === 'adaptive'}
	<!-- Table view (@2xl+) -->
	<div class="hidden @2xl:block">
		<Table
			{data}
			{columns}
			{href}
			{cell}
			{expanded}
			{footer} />
	</div>
{/if}

<!-- Card view (below @2xl in adaptive view, all widths in cards view) -->
<div
	class="grid grid-cols-1 gap-3 @md:grid-cols-2 {view === 'adaptive' ? '@2xl:hidden' : ''}">
	{#each data as row, i (i)}
		{#if href?.(row)}
			<a
				href={href!(row)!}
				class="group/row block">
				<Card class="h-full transition-colors hover:bg-surface-hover">
					{@render card(row)}
				</Card>
			</a>
		{:else}
			<Card class="h-full">
				{@render card(row)}
			</Card>
		{/if}
	{/each}
</div>

{#if footer}
	<div class="mt-3 {view === 'adaptive' ? '@2xl:hidden' : ''}">
		{@render footer()}
	</div>
{/if}
