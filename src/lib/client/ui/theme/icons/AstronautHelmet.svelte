<script lang="ts">
	import type { LucideProps } from '@lucide/svelte';
	import { astronautHelmet } from '@lucide/lab';
	import LabIcon from './LabIcon.svelte';

	let props: LucideProps = $props();
</script>

<LabIcon
	iconNode={astronautHelmet}
	{...props} />
