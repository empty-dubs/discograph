<script lang="ts">
	import { seedFromGraphNode } from '../../../../../nexus/discogs/loader';
	import { resetWorkspace } from '../../../../../nexus/session';
	import { graph } from '../../../../../graph/graph';
	import { plugin as source } from '../../../../../plugins/discogs';

	import NodeLoadButton from '../../../../shared/NodeLoadButton.svelte';
	import Crawler from '../../../../../nexus/discogs/stores/CrawlState.svelte';
	import SelectedNode from '../../../../../nexus/discogs/stores/SelectedNodeState.svelte';

</script>

{ const isLoading = $derived(SelectedNode.isLoading || Crawler.isRunning) }
{ const collapseDisabled = $derived(!SelectedNode.isEntityDocumentLoaded || SelectedNode.isBlocked || !SelectedNode.hasChildren || isLoading) }
{ const resetDisabled = $derived(!SelectedNode.isEntityDocumentLoaded || SelectedNode.isBlocked || !SelectedNode.attributes || isLoading || source.session.rateLimit.isRateLimited) }
{ const clearDisabled = $derived(graph.data.isEmpty || isLoading) }
<div class="flex flex-col gap-2" role="group" aria-label="Global graph actions">
	<NodeLoadButton disabled={collapseDisabled} onclick={() => SelectedNode.collapseNode()}>
		Collapse children
	</NodeLoadButton>

	<NodeLoadButton disabled={resetDisabled} onclick={() => seedFromGraphNode(SelectedNode.representation!)}>
		Reset graph to this node
	</NodeLoadButton>

	<NodeLoadButton disabled={clearDisabled} onclick={() => resetWorkspace()}>
		Clear graph
	</NodeLoadButton>
</div>
