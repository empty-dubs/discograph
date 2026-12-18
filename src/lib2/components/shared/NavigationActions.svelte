<script lang="ts">
	import { isDev } from '$lib/app/dev';
	import { seedFromGraphNode } from '../../nexus/discogs/loader';
	import { isNeighborCrawlable } from '../../nexus/discogs/crawler';
	import { plugin as source } from '../../plugins/discogs';

	import { crawlState } from '../../nexus/discogs/stores/CrawlState.svelte';
	import SelectedNodeState from '../../nexus/discogs/stores/SelectedNodeState.svelte';
	import NavigationButton from './NavigationButton.svelte';

	import type { EntityRepresentation } from '../../plugins/discogs';

	interface Props {
		representation: EntityRepresentation;
		layout?: 'panel' | 'menu';
		onAction?: () => void;
	}

	let { representation, layout = 'panel', onAction }: Props = $props();

	const node = $derived(SelectedNodeState);

	const isActionDisabled = $derived(
		!representation
		|| !representation.externalId
		|| !representation.entityType
		|| source.fetch.isBlocked(representation.entityType, representation.externalId)
		|| node.isLoading
		|| crawlState.isRunning
		|| source.session.rateLimit.isRateLimited
	);

	const isAddToGraphDisabled = $derived(
		isActionDisabled
		|| !node.id
		|| !isNeighborCrawlable(node.id, representation)
	);

	function handleAddToGraph() {
		if (isAddToGraphDisabled) return;

		node.runPatch(representation.neighborGroup!, representation);
		onAction?.();
	}

	function handleReset() {
		if (isActionDisabled) return;

		seedFromGraphNode({
			id: source.compositions.getEntityId(representation.entityType!, representation.externalId),
			type: representation.entityType!,
			label: (representation.entityName ?? '').trim() || 'Unknown',
			externalId: representation.externalId
		});
		onAction?.();
	}
</script>

<div class={layout === 'panel' ? 'flex flex-col gap-1' : ''}>
	{const menuRole = $derived(layout === 'menu' ? 'menuitem' : undefined)}

	{#if representation?.neighborGroup}
		<NavigationButton
			{layout}
			role={menuRole}
			disabled={isAddToGraphDisabled}
			onclick={handleAddToGraph}
		>
			Add to graph
		</NavigationButton>
	{/if}

	<NavigationButton
		{layout}
		role={menuRole}
		disabled={isActionDisabled}
		onclick={handleReset}
	>
		Reset graph to this node
	</NavigationButton>

	{const discogsUrl = $derived(representation.urls?.discogsWebsiteUrl)}

	<NavigationButton
		{layout}
		role={menuRole}
		href={discogsUrl}
		disabled={isActionDisabled || !discogsUrl}
		onclick={() => onAction?.()}
	>
		View on Discogs
	</NavigationButton>

	{const discogsApiUrl = $derived(representation.urls?.discogsApiUrl)}

	{#if isDev && discogsApiUrl}
		<NavigationButton
			{layout}
			role={menuRole}
			href={discogsApiUrl}
			disabled={isActionDisabled || !discogsApiUrl}
			onclick={() => onAction?.()}
		>
			View Payload
		</NavigationButton>
	{/if}

	{const youtubeSearchUrl = $derived(representation.urls?.youtubeSearchUrl)}

	<NavigationButton
		{layout}
		role={menuRole}
		href={youtubeSearchUrl}
		disabled={isActionDisabled || !youtubeSearchUrl}
		onclick={() => onAction?.()}
	>
		Search on YouTube
	</NavigationButton>
</div>
