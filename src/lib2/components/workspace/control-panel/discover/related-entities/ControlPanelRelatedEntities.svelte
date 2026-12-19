<script lang="ts">
	import CollapsibleSection from '../../../../shared/CollapsibleSection.svelte';
	import NavigationList from '../../../../shared/NavigationList.svelte';
	import { RELATED_ENTITIES_ACCORDION_KEY } from '../../../../shared/accordion-context';
	import { setAccordion } from '../../../../shared/accordion.svelte';
	import SelectedNodeState from '../../../../../nexus/discogs/stores/SelectedNodeState.svelte';

	setAccordion(RELATED_ENTITIES_ACCORDION_KEY);
</script>

{const node = $derived(SelectedNodeState)}

{#if !node.attributes && !node.document}
	<p class="text-muted m-0 text-sm">Select a node to browse related entities.</p>
{:else if node.isEntityDocumentLoading}
	<p class="text-muted m-0 text-sm">Loading...</p>
{:else if node.isEntityDocumentFailed}
	<p class="text-muted m-0 text-sm">Failed to load entity data.</p>
{:else if node.isBlocked || node.relatedEntityGroups.length === 0}
	<p class="text-muted m-0 text-sm">No entity groups for this node.</p>
{:else}
	{#each node.relatedEntityGroups as group (group.id)}
		{const relatedEntities = $derived(node.relatedEntities(group.id))}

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
