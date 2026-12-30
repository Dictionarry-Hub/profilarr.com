<script lang="ts">
	import type { LucideProps } from '@lucide/svelte';
	import { floppyDisk2 } from '@lucide/lab';
	import LabIcon from './LabIcon.svelte';

	let props: LucideProps = $props();
</script>

<LabIcon
	iconNode={floppyDisk2}
	{...props} />
