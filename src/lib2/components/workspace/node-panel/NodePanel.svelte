<script lang="ts">
	import NavigationActions from '../../shared/NavigationActions.svelte';
	import NodePanelDetails from './NodePanelDetails.svelte';
	import SelectedNode from '../../../nexus/discogs/stores/SelectedNodeState.svelte';
</script>

<aside class="bg-panel flex h-full min-h-0 flex-col rounded-lg px-4 py-0 overflow-hidden">
	{#if SelectedNode.id}
		<div class="min-h-0 flex-1 flex flex-col overflow-hidden">
			{#key SelectedNode.id}
				<NodePanelDetails />
			{/key}
		</div>
	{/if}

	{#if SelectedNode.representation}
		<div class="border-border/50 border-t pt-2 pb-2 shrink-0">
			<NavigationActions representation={SelectedNode.representation} layout="panel" />
		</div>
	{/if}
</aside>
