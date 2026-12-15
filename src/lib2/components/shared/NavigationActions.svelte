<script lang="ts">
	import { isDev } from '$lib/app/dev';
	import { seedFromGraphNode } from '../../nexus/discogs/loader';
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

	const isActionDisabled = $derived(
		!representation
		|| !representation.externalId
		|| !representation.entityType
		|| source.fetch.isBlocked(representation.entityType, representation.externalId)
		|| SelectedNodeState.isLoading
		|| crawlState.isRunning
		|| source.stores.rateLimit.isRateLimited
	);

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

	<NavigationButton
		{layout}
		role={menuRole}
		disabled={isActionDisabled}
		onclick={handleReset}
	>
		Reset graph to this node
	</NavigationButton>

	{const discogsWebsiteUrl = $derived(representation.urls?.discogsWebsiteUrl)}
	<NavigationButton
		{layout}
		role={menuRole}
		href={discogsWebsiteUrl}
		disabled={isActionDisabled || !discogsWebsiteUrl}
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
