<script lang="ts">
	import { plugin as source } from '../../../plugins/discogs';

	import NodeTypePill from '../../shared/NodeTypePill.svelte';

	interface Props {
		type: string;
	}

	let { type }: Props = $props();
</script>

{const entityPresentation = $derived(source.presentation.entities[type])}
{#if entityPresentation}
	<dt class="text-muted">Type</dt>
	<dd class="m-0">
		<NodeTypePill {type}/>
	</dd>
{/if}
