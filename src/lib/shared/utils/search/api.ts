import type { ApiSpec } from '#lib/types/api.ts';
import type { SearchEntry } from './types.js';

// One entry per API operation. The HTML API reference is a single page with
// per-endpoint anchor ids (id={operationId}), so entries anchor into it.

export function buildApiEndpointEntries(spec: ApiSpec): SearchEntry[] {
	const page = `/api/v${spec.version}`;

	return spec.tags.flatMap((tag) =>
		tag.endpoints.map((endpoint): SearchEntry => ({
			title: endpoint.summary || `${endpoint.method} ${endpoint.path}`,
			url: `${page}#${endpoint.operationId}`,
			type: 'api-endpoint',
			blurb: `${endpoint.method} ${spec.baseUrl}${endpoint.path}`,
			keywords: [tag.name, 'api endpoint']
		}))
	);
}
