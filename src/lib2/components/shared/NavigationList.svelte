<script lang="ts">
	import NavigationElement from './NavigationElement.svelte';

	import type { IEntityRepresentation } from '../../plugins/discogs';

	interface Props {
		representations: IEntityRepresentation[];
	}

	let { representations }: Props = $props();
</script>

<div>
	{#each representations as representation}
		<NavigationElement {representation} class="border-t border-border" />
	{/each}
</div>
