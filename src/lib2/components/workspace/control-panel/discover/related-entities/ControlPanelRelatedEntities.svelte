<script lang="ts">
	import { RELATED_ENTITIES_ACCORDION_KEY } from '../../../../shared/accordion-context';

	import { setAccordion } from '../../../../shared/accordion.svelte';
	import SelectedNode from '../../../../../nexus/discogs/stores/SelectedNodeState.svelte';

	import CollapsibleSection from '../../../../shared/CollapsibleSection.svelte';
	import NavigationList from '../../../../shared/NavigationList.svelte';
	import NavigationHelperText from '../../../../shared/NavigationHelperText.svelte';

	setAccordion(RELATED_ENTITIES_ACCORDION_KEY);
</script>

<div class="flex h-full min-h-0 flex-col">
	{#if !SelectedNode.attributes && !SelectedNode.document}
		<NavigationHelperText message="Select a node to browse related entities." />
	{:else if SelectedNode.isEntityDocumentLoading}
		<NavigationHelperText message="Loading..." />
	{:else if SelectedNode.isEntityDocumentFailed}
		<NavigationHelperText message="Failed to load entity data." />
	{:else if !SelectedNode.isEntityDocumentFetched || SelectedNode.isBlocked || SelectedNode.relatedEntityGroups.length === 0}
		<NavigationHelperText message="No entity groups for this node." />
	{:else}
		<div class="scroll-pane min-h-0 min-w-0 flex-1">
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
		</div>
	{/if}
</div>
