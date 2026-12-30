<script lang="ts">
	import type { Component, Snippet } from 'svelte';
	import Copy from '@lucide/svelte/icons/copy';
	import Check from '@lucide/svelte/icons/check';
	import Button from '#lib/client/ui/button/Button.svelte';
	import { highlight } from './highlight.js';
	import { wrapIndents } from './indent.js';
	import { markSegments, stripMarks } from './marks.js';

	interface CodeItem {
		title: string;
		code: string;
		language: string;
		icon?: Component<{ size?: number; class?: string }>;
	}

	interface Props {
		items: CodeItem[];
		overflow?: 'scroll' | 'wrap';
		/** Render `[text]` in the code as a highlighted range, without the
		    brackets. Marked code renders as plain text, without Shiki. */
		marks?: boolean;
		footer?: Snippet<[number]>;
		headerActions?: Snippet;
	}

	interface HighlightedItem {
		key: string;
		html: string;
	}

	let { items, overflow = 'scroll', marks = false, footer, headerActions }: Props = $props();

	let activeTab = $state(0);
	let copied = $state(false);
	let highlighted = $state<Array<HighlightedItem | undefined>>([]);
	let highlightRequest = 0;

	function highlightKey(code: string, language: string): string {
		return `${language}\u0000${code}`;
	}

	$effect(() => {
		if (marks) return;
		const index = activeTab;
		const item = items[index];
		if (!item) return;

		const code = item.code.trim();
		const key = highlightKey(code, item.language);
		const request = ++highlightRequest;
		if (highlighted[index]?.key === key) return;

		void highlight(code, item.language, wrapIndents(code, item.language))
			.then((html) => {
				if (!html || request !== highlightRequest) return;
				highlighted[index] = { key, html };
				highlighted = [...highlighted];
			})
			.catch(() => {
				// Plain code remains visible when highlighting is unavailable.
			});
	});

	async function copyToClipboard() {
		const code = items[activeTab].code.trim();
		try {
			await navigator.clipboard.writeText(marks ? stripMarks(code) : code);
			copied = true;
			setTimeout(() => {
				copied = false;
			}, 2000);
		} catch {
			// Clipboard API unavailable
		}
	}
</script>

<div class="code-block">
	{#if items.length > 1}
		<div class="code-header tabbed">
			<div class="code-tabs">
				{#each items as item, index (item.title)}
					<button
						type="button"
						class="code-tab"
						class:active={activeTab === index}
						onclick={() => (activeTab = index)}>
						{#if item.icon}
							{@const Icon = item.icon}
							<Icon size={14} />
						{/if}
						{item.title}
					</button>
				{/each}
			</div>
			<div class="code-actions">
				{#if headerActions}
					{@render headerActions()}
				{/if}
				<Button
					type="button"
					variant="default"
					size="sm"
					icon={copied ? Check : Copy}
					iconClass={copied ? 'text-success-icon' : ''}
					onclick={copyToClipboard}
					aria-label="Copy code" />
			</div>
		</div>
	{:else}
		<div class="code-header">
			<div class="code-title">
				{#if items[0].icon}
					{@const Icon = items[0].icon}
					<Icon size={14} />
				{/if}
				<span>{items[0].title}</span>
			</div>
			<div class="code-actions">
				{#if headerActions}
					{@render headerActions()}
				{/if}
				<Button
					type="button"
					variant="default"
					size="sm"
					icon={copied ? Check : Copy}
					iconClass={copied ? 'text-success-icon' : ''}
					onclick={copyToClipboard}
					aria-label="Copy code" />
			</div>
		</div>
	{/if}

	<div
		class="code-body"
		class:wrap={overflow === 'wrap'}>
		{#each items as item, index (index)}
			{@const code = item.code.trim()}
			{@const rendered = highlighted[index]}
			<div
				class="code-panel"
				class:hidden={index !== activeTab}>
				{#if marks}
					{@const indents = wrapIndents(stripMarks(code), item.language)}
					<pre><code
							>{#each code.split('\n') as line, i (i)}{i > 0 ? '\n' : ''}<span
									class="line"
									style:--indent={indents[i]}
									>{#each markSegments(line) as segment, j (j)}{#if segment.marked}<mark
												>{segment.text}</mark
											>{:else}{segment.text}{/if}{/each}</span
								>{/each}</code></pre>
				{:else if rendered?.key === highlightKey(code, item.language)}
					<!-- eslint-disable-next-line svelte/no-at-html-tags -- highlighted code from Shiki -->
					{@html rendered.html}
				{:else}
					{@const indents = wrapIndents(code, item.language)}
					<pre><code
							>{#each code.split('\n') as line, i (i)}{i > 0 ? '\n' : ''}<span
									class="line"
									style:--indent={indents[i]}>{line}</span
								>{/each}</code></pre>
				{/if}
			</div>
		{/each}
	</div>

	{#if footer}
		<div class="code-footer">
			{@render footer(activeTab)}
		</div>
	{/if}
</div>

<style>
	.code-block {
		border: 1px solid var(--theme-border);
		border-radius: var(--theme-radius-card);
		overflow: hidden;
		background: var(--theme-surface-muted);
		margin-bottom: 1.25rem;
	}

	.code-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 0.5rem 0 0;
		min-height: 2.5rem;
		border-bottom: 1px solid var(--theme-border-muted);
		background: var(--theme-surface);
	}

	.code-header.tabbed {
		padding: 0 0.5rem 0 0;
	}

	.code-tabs {
		display: flex;
	}

	.code-tab {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.75rem 1rem;
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--theme-text-muted);
		background: none;
		border: none;
		border-bottom: 2px solid transparent;
		cursor: pointer;
		transition:
			color 0.15s,
			background-color 0.15s,
			border-color 0.15s;
	}

	.code-tab:hover {
		color: var(--theme-text);
		background: var(--theme-surface-hover-muted);
	}

	.code-tab.active {
		color: var(--theme-text);
		background: var(--theme-surface-hover-muted);
		border-bottom-color: var(--theme-accent-solid);
	}

	.code-title {
		display: flex;
		align-items: center;
		gap: 0.375rem;
		padding-left: 0.75rem;
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--theme-text-muted);
	}

	.code-actions {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	.code-footer {
		border-top: 1px solid var(--theme-border-muted);
		padding: 0.5rem 0.75rem;
		font-size: 0.8125rem;
		color: var(--theme-text-soft);
	}

	.code-body {
		overflow: hidden;
	}

	.code-panel {
		padding: 1rem;
		overflow-x: auto;
	}

	.code-panel.hidden {
		display: none;
	}

	.code-body.wrap .code-panel {
		overflow-x: hidden;
	}

	/* Shiki output styling */
	.code-panel :global(pre) {
		margin: 0;
		padding: 0;
		background: transparent !important;
		font-family: var(--theme-font-mono);
		font-size: 0.8125rem;
		line-height: 1.625;
	}

	.code-panel :global(code) {
		font-family: inherit;
		font-size: inherit;
		background: none;
		padding: 0;
		border-radius: 0;
	}

	/* A marked range, from `marks` mode. */
	.code-panel mark {
		background: var(--theme-success-bg);
		color: var(--theme-success-text);
		padding: 0.0625rem 0.125rem;
		margin: 0 -0.125rem;
	}

	/* Wrap at spaces, and break a word only when it can't fit on a line of its
	   own. Each line hangs its continuation at --indent, set per line from
	   wrapIndents. */
	.code-body.wrap .code-panel :global(pre) {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.code-body.wrap .code-panel :global(.line) {
		display: inline-block;
		width: 100%;
		padding-left: calc(var(--indent, 0) * 1ch);
		text-indent: calc(var(--indent, 0) * -1ch);
	}
</style>
