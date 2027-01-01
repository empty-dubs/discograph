<script lang="ts">
	import { plugin as source } from '../../../../../plugins/discogs';

	import NodeLoadActions from '../../../../shared/NodeLoadActions.svelte';
	import NavigationHelperText from '../../../../shared/NavigationHelperText.svelte';
	import NavigationList from '../../../../shared/NavigationList.svelte';
	import SelectedNode from '../../../../../nexus/discogs/stores/SelectedNodeState.svelte';
</script>

<div class="flex h-full min-h-0 flex-col gap-2">
	<div class="flex w-full min-w-0 shrink-0 flex-col gap-2">
		<NodeLoadActions
			neighborGroups={source.constants.releasesTabNeighborGroups}
			layout="stack"
			buttonVariant="standard"
			buttonLayout="row"
		/>
	</div>

	<div class="scroll-pane flex min-h-0 min-w-0 flex-1 flex-col m-0 text-muted text-sm">
		{#if !SelectedNode.attributes}
			<NavigationHelperText message="Select an artist, label, or master and load masters or releases to begin."/>
		{:else if !SelectedNode.hasReleaseParentType}
			<NavigationHelperText message="Selected node must be an artist, label, or master."/>
		{:else if SelectedNode.isLoading && !SelectedNode.hasReleaseData}
			<NavigationHelperText message="Loading releases..."/>
		{:else if !SelectedNode.hasReleaseData}
			<NavigationHelperText message="Use buttons above to fetch releases."/>
		{:else}
			<NavigationList representations={SelectedNode.releases} />
		{/if}
	</div>
</div>
