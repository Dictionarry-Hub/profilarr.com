import { mdsvex, code_highlighter } from 'mdsvex';
import adapter from '@sveltejs/adapter-static';
import rehypeSlug from 'rehype-slug';
import remarkMath from 'remark-math';
import rehypeKatexSvelte from 'rehype-katex-svelte';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import { mermaidBlock } from './tooling/markdown/mermaid.ts';
import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import type { Plugin } from 'vite';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const DEVELOPMENT_SITE_URL = 'http://localhost:5173';
const TEST_SITE_URL = 'https://profilarr.com';

function resolveSiteUrl(mode: string): { configured: boolean; value: string } {
	const environment = loadEnv(mode, process.cwd(), 'PUBLIC_');
	const configuredValue = process.env.PUBLIC_SITE_URL ?? environment.PUBLIC_SITE_URL;
	const value =
		configuredValue ||
		(mode === 'development'
			? DEVELOPMENT_SITE_URL
			: mode === 'test'
				? TEST_SITE_URL
				: TEST_SITE_URL);

	let url: URL;
	try {
		url = new URL(value);
	} catch {
		throw new Error('PUBLIC_SITE_URL must be a valid absolute URL.');
	}

	if (
		(url.protocol !== 'http:' && url.protocol !== 'https:') ||
		url.username ||
		url.password ||
		url.pathname !== '/' ||
		url.search ||
		url.hash
	) {
		throw new Error('PUBLIC_SITE_URL must be an HTTP or HTTPS origin without a path or query.');
	}

	return { configured: Boolean(configuredValue), value: url.origin };
}

function requireProductionSiteUrl(configured: boolean): Plugin {
	return {
		name: 'require-production-site-url',
		apply: 'build',
		buildStart() {
			if (!configured) {
				throw new Error('PUBLIC_SITE_URL is required for production builds.');
			}
		}
	};
}

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
	const siteUrl = resolveSiteUrl(mode);

	return {
		define: {
			'import.meta.env.PUBLIC_SITE_URL': JSON.stringify(siteUrl.value)
		},
		plugins: [
			requireProductionSiteUrl(siteUrl.configured),
			tailwindcss(),
			sveltekit({
				compilerOptions: {
					// Force runes mode for the project, except for libraries and mdsvex files.
					// mdsvex emits `export let` for frontmatter, which is invalid in runes mode.
					// Can be removed in svelte 6.
					runes: ({ filename }) => {
						if (filename.split(/[/\\]/).includes('node_modules')) return undefined;
						if (filename.endsWith('.md') || filename.endsWith('.svx')) return undefined;

						return true;
					}
				},
				preprocess: [
					mdsvex({
						extensions: ['.svx', '.md'],
						// ```mermaid fences render to inline SVG at build time; every other
						// language keeps mdsvex's default Prism highlighting.
						highlight: {
							highlighter: (code, lang, meta, filename, optimise) =>
								lang === 'mermaid'
									? mermaidBlock(code, filename)
									: code_highlighter(code, lang, meta, filename, optimise)
						},
						// remark-math is pinned to an old major: mdsvex bundles an older
						// remark, and newer plugin versions target a micromark-based tree
						// it cannot parse.
						remarkPlugins: [remarkMath],
						rehypePlugins: [rehypeKatexSvelte, rehypeSlug],
						layout: {
							'docs': resolve(__dirname, 'src/lib/layouts/Article.svelte'),
							'dev-logs': resolve(__dirname, 'src/lib/layouts/Article.svelte'),
							'wiki': resolve(__dirname, 'src/lib/layouts/Article.svelte')
						}
					})
				],
				extensions: ['.svelte', '.svx', '.md'],
				adapter: adapter(),
				prerender: { handleUnseenRoutes: 'ignore' }
			})
		],
		test: { include: ['tests/**/*.test.ts'] }
	};
});
