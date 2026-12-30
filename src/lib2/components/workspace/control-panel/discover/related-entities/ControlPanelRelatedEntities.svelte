<script lang="ts">
	import { RELATED_ENTITIES_ACCORDION_KEY } from '../../../../shared/accordion-context';

	import { setAccordion } from '../../../../shared/accordion.svelte';
	import SelectedNode from '../../../../../nexus/discogs/stores/SelectedNodeState.svelte';

	import CollapsibleSection from '../../../../shared/CollapsibleSection.svelte';
	import NavigationList from '../../../../shared/NavigationList.svelte';

	setAccordion(RELATED_ENTITIES_ACCORDION_KEY);
</script>

{#if !SelectedNode.attributes && !SelectedNode.document}
	<p class="text-muted m-0 text-sm">Select a node to browse related entities.</p>
{:else if SelectedNode.isEntityDocumentLoading}
	<p class="text-muted m-0 text-sm">Loading...</p>
{:else if SelectedNode.isEntityDocumentFailed}
	<p class="text-muted m-0 text-sm">Failed to load entity data.</p>
{:else if SelectedNode.isBlocked || SelectedNode.relatedEntityGroups.length === 0}
	<p class="text-muted m-0 text-sm">No entity groups for this node.</p>
{:else}
	{#each SelectedNode.relatedEntityGroups as group}
		{const relatedEntities = $derived(SelectedNode.relatedEntities(group.id))}

		<CollapsibleSection
			id={group.id}
			title={group.title}
			count={relatedEntities.length}
			useRelatedEntitiesAccordion
		>
			<NavigationList representations={relatedEntities} />
		</CollapsibleSection>
	{/each}
{/if}
