<script lang="ts">
	import { seedFromGraphNode } from '../../../../../nexus/discogs/loader';
	import { resetWorkspace } from '../../../../../nexus/session';
	import { graph } from '../../../../../graph/graph';
	import { plugin as source } from '../../../../../plugins/discogs';

	import NodeLoadButton from '../../../../shared/NodeLoadButton.svelte';
	import { crawlState } from '../../../../../nexus/discogs/stores/CrawlState.svelte';
	import SelectedNodeState from '../../../../../nexus/discogs/stores/SelectedNodeState.svelte';

	const node = $derived(SelectedNodeState);
</script>

{ const isLoading = $derived(node.isLoading || crawlState.isRunning) }
{ const collapseDisabled = $derived(!node.isEntityDocumentLoaded || node.isBlocked || !node.hasChildren || isLoading) }
{ const resetDisabled = $derived(!node.isEntityDocumentLoaded || node.isBlocked || !node.attributes || isLoading || source.session.rateLimit.isRateLimited) }
{ const clearDisabled = $derived(graph.data.isEmpty || isLoading) }
<div class="flex flex-col gap-2" role="group" aria-label="Global graph actions">
	<NodeLoadButton disabled={collapseDisabled} onclick={() => node.collapseNode()}>
		Collapse children
	</NodeLoadButton>

	<NodeLoadButton disabled={resetDisabled} onclick={() => seedFromGraphNode(node.representation!)}>
		Reset graph to this node
	</NodeLoadButton>

	<NodeLoadButton disabled={clearDisabled} onclick={() => resetWorkspace()}>
		Clear graph
	</NodeLoadButton>
</div>
