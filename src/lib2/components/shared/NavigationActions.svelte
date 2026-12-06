<script lang="ts">
	import { isDev } from '$lib/app/dev';
	import { seedFromGraphNode } from '../../nexus/discogs/loader';
	import { plugin as source } from '../../plugins/discogs';

	import { crawlState } from '../../nexus/discogs/stores/CrawlState.svelte';
	import SelectedNodeState from '../../nexus/discogs/stores/SelectedNodeState.svelte';
	import NavigationButton from './NavigationButton.svelte';

	import type { EntityType, NavigationPayload } from '../../plugins/discogs';

	interface Props {
		item: NavigationPayload;
		layout?: 'panel' | 'menu';
		onAction?: () => void;
	}

	let { item, layout = 'panel', onAction }: Props = $props();

	const isActionDisabled = $derived(
		!item
		|| !item.externalId
		|| !item.entityType
		|| source.fetch.isBlocked(item.entityType, item.externalId as number)
		|| SelectedNodeState.isLoading
		|| crawlState.isRunning
		|| source.stores.rateLimit.isRateLimited
	);

	function handleReset() {
		if (isActionDisabled) return;

		seedFromGraphNode({
			id: source.compositions.getEntityId(item.entityType as EntityType, item.externalId as number),
			type: item.entityType as EntityType,
			label: (item.query ?? '').trim() || 'Unknown',
			externalId: item.externalId as number
		});
		onAction?.();
	}
</script>

<div class={layout === 'panel' ? 'flex flex-col gap-1' : ''}>
	{const menuRole = $derived(layout === 'menu' ? 'menuitem' : undefined)}

	<NavigationButton
		{layout}
		role={menuRole}
		disabled={isActionDisabled}
		onclick={handleReset}
	>
		Reset graph to this node
	</NavigationButton>

	{const discogsUrl = $derived(source.compositions.getDiscogsWebsiteUrl(item.entityType as EntityType, item.externalId as number))}

	<NavigationButton
		{layout}
		role={menuRole}
		href={discogsUrl}
		disabled={isActionDisabled || !discogsUrl}
		onclick={() => onAction?.()}
	>
		View on Discogs
	</NavigationButton>

	{const discogsApiUrl = $derived(source.compositions.getDiscogsApiUrl(item.entityType as EntityType, item.externalId as number))}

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

	{const youtubeUrl = $derived(
		source.compositions.getYouTubeSearchUrl({
			query: item.query,
			entityType: item.entityType,
			artist: item.artist,
			year: item.year
		})
	)}
	<NavigationButton
		{layout}
		role={menuRole}
		href={youtubeUrl}
		disabled={isActionDisabled || !youtubeUrl}
		onclick={() => onAction?.()}
	>
		Search on YouTube
	</NavigationButton>
</div>
