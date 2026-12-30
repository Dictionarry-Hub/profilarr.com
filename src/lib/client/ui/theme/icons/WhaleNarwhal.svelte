<script lang="ts">
	import type { LucideProps } from '@lucide/svelte';
	import { whaleNarwhal } from '@lucide/lab';
	import LabIcon from './LabIcon.svelte';

	let props: LucideProps = $props();
</script>

<LabIcon
	iconNode={whaleNarwhal}
	{...props} />
