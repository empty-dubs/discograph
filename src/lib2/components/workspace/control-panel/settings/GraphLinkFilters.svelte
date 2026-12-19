<script lang="ts">
	import { graph } from '../../../../graph/graph';
	import { plugin as source } from '../../../../plugins/discogs';

	import type { RelationshipType } from '../../../../plugins/discogs';

	function isEnabled(type: RelationshipType): boolean {
		return !graph.data.isEmpty && (graph.presentation.linkTypeCounts[type] ?? 0) > 0;
	}
</script>

<div class="grid grid-cols-3 gap-x-4">
	{#each Object.values(source.constants.relationshipTypes) as column}
		<div class="flex flex-col">
			{#each column as type}
				{const highlighted = $derived(graph.presentation.highlightedLinkType === type)}
				{const active = $derived(graph.presentation.highlightedLinkType !== null)}
				{const count = $derived(graph.presentation.linkTypeCounts[type] ?? 0)}
				{const enabled = $derived(isEnabled(type))}
				{const relationshipPresentation = $derived(source.presentation.relationships[type])}
				<span
					role="presentation"
					class="ui-list-item {enabled ? 'hover:bg-panel' : 'cursor-not-allowed opacity-50'}"
					onmouseenter={() => {
						if (enabled) graph.presentation.setHighlightedLinkType(type);
					}}
					onmouseleave={() => {
						if (enabled) graph.presentation.clearHighlightedLinkType();
					}}
				>
					<span class:opacity-45={active && !highlighted}>
						{relationshipPresentation?.label ?? type}
					</span>

					{#if count > 0}
						<span class="text-sm text-gray-500">{count}</span>
					{/if}
				</span>
			{/each}
		</div>
	{/each}
</div>
