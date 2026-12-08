import type { MarkdownColumn } from '#lib/shared/utils/llm/components.js';

// Component data for the Deploy page. The page renders it and the Markdown
// mirror serializes it, so both show the same thing.

type DeployPage = {
	feature: string;
	href: string;
	description: string;
};

export const deployPages: DeployPage[] = [
	{
		feature: 'Arr Instances',
		href: '/deploy/arr-instances',
		description:
			'Connect Radarr and Sonarr to Profilarr, test connections, and browse their libraries.'
	},
	{
		feature: 'Sync',
		href: '/deploy/sync',
		description:
			'Choose what each instance receives and push it manually, on a schedule, or when a database updates.'
	},
	{
		feature: 'Drift',
		href: '/deploy/drift',
		description: 'Check whether Radarr or Sonarr still matches what Profilarr expects.'
	},
	{
		feature: 'Cleanup',
		href: '/deploy/cleanup',
		description:
			'Remove profiles, custom formats, and deleted media that Profilarr no longer manages.'
	},
	{
		feature: 'Upgrades',
		href: '/deploy/upgrades',
		description:
			'Search your existing library for better releases instead of waiting on RSS feeds.'
	},
	{
		feature: 'Renames',
		href: '/deploy/renames',
		description:
			'Ask Radarr or Sonarr to rename existing files and folders when metadata or naming formats change.'
	}
];

export const deployPageColumns: MarkdownColumn<DeployPage>[] = [
	{ key: 'feature', header: 'Feature', markdown: (row) => `[${row.feature}](${row.href})` },
	{ key: 'description', header: 'What it does' }
];
