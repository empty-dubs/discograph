<script lang="ts">
	import SelectedNode from '../../../nexus/discogs/stores/SelectedNodeState.svelte';

	const entityInfo = $derived(SelectedNode.info);
</script>

{const urls = $derived(entityInfo?.websites ?? []);}

<div class="space-y-1">
	{#each urls as url}
		<a href={url.href} title={url.label} target="_blank" rel="noopener noreferrer" class="text-accent block hover:underline">
			{url.label}
		</a>
	{/each}
</div>
