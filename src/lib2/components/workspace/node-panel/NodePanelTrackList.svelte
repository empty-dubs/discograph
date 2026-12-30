<script lang="ts">
	import SelectedNodeState from '../../../nexus/discogs/stores/SelectedNodeState.svelte';

	const node = $derived(SelectedNodeState);
</script>

<div class="space-y-0">
	{#each node.relatedEntities('tracks') as track}
		<a
			href={track.youtubeSearchUrl}
			target="_blank"
			rel="noopener noreferrer"
			class="ui-list-button flex items-center gap-2 no-underline gap-0.75 pl-0 border-b border-border"
			title="Search track on YouTube"
		>
			<span class="min-w-0 flex-1 truncate">
				{track.label}
			</span>
			{#if track.metadata}
				<span class="text-muted shrink-0 text-sm">{track.metadata}</span>
			{/if}
		</a>
	{/each}
</div>
