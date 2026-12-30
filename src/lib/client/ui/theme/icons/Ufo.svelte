<script lang="ts">
	import type { LucideProps } from '@lucide/svelte';
	import { ufo } from '@lucide/lab';
	import LabIcon from './LabIcon.svelte';

	let props: LucideProps = $props();
</script>

<LabIcon
	iconNode={ufo}
	{...props} />
