<script lang="ts">
	import SelectedNodeState from '../../../nexus/discogs/stores/SelectedNodeState.svelte';

	const node = $derived(SelectedNodeState);
</script>

<div class="space-y-1">
	{#each node.relatedEntities('tracks') as track}

		{#if !track.urls?.youtubeSearchUrl}
			<span class="block px-0 py-0.5 text-sm text-gray-200">{track.label}</span>
		{:else}
			<a
				href={track.urls?.youtubeSearchUrl}
				target="_blank"
				rel="noopener noreferrer"
				class="ui-list-button no-underline gap-0.75 pl-0 border-b border-border"
				title="Search track on YouTube"
			>
				{track.label}
			</a>
		{/if}
	{/each}
</div>
