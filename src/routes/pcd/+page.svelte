<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { database } from '#lib/client/ui/database/database.svelte.ts';
	import SEO from '#lib/client/ui/utils/SEO.svelte';

	let { data } = $props();

	onMount(() => {
		database.init(data.pcdDatabases);
		goto(`/pcd/${database.current}/`, { replaceState: true });
	});
</script>

<SEO
	title="PCD Browser"
	description="Browse Profilarr Compliant Database entities." />
