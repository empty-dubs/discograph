<script lang="ts">
	import { plugin as source } from '../../../plugins/discogs';

	import EntityTypePill from '../../shared/EntityTypePill.svelte';

	import type { EntityType } from '../../../plugins/discogs';

	interface Props {
		type: EntityType;
	}

	let { type }: Props = $props();
</script>

{const entityPresentation = $derived(source.presentation.entities[type])}

{#if entityPresentation}
	<dt class="text-muted">Type</dt>
	<dd class="m-0">
		<EntityTypePill {type}/>
	</dd>
{/if}
