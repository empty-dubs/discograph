<script lang="ts">
	import { plugin as source } from '../../plugins/discogs';

	import Crawler from '../../nexus/discogs/stores/CrawlState.svelte';
	import SelectedNode from '../../nexus/discogs/stores/SelectedNodeState.svelte';
	import NodeLoadButton from './NodeLoadButton.svelte';

	import type { NeighborGroup } from '../../plugins/discogs';

	interface LoadButtonState {
		exhausted: boolean;
		label: string;
		type: NeighborGroup;
	};

	interface Props {
		layout?: 'menu' | 'stack';
		buttonVariant?: 'ghost' | 'standard';
		buttonLayout?: 'column' | 'row';
		neighborGroups?: NeighborGroup[];
		onAction?: () => void;
	}

	let {
		layout = 'stack',
		buttonVariant = 'ghost',
		buttonLayout = 'column',
		neighborGroups,
		onAction
	}: Props = $props();

	function handleClick(neighborGroup: NeighborGroup) {
		void SelectedNode.runPatch(neighborGroup);
		onAction?.();
	}

	function pagedLoadButtonState(neighborGroup: Extract<NeighborGroup, 'master_releases' | 'releases'>): LoadButtonState {
		const loaded = SelectedNode.hasPagedDocument(neighborGroup);
		const label = loaded
			? `Load more ${neighborGroup === 'releases' ? 'releases' : 'master releases'}`
			: source.constants.neighborGroupLabels[neighborGroup] ?? '';

		return {
			label,
			exhausted: loaded && !SelectedNode.hasMorePages(neighborGroup),
			type: neighborGroup
		};
	}

	function documentLoadButtonState(neighborGroup: NeighborGroup): LoadButtonState {
		const exhausted = SelectedNode.isNeighborGroupExhausted(neighborGroup);
		const label = source.constants.neighborGroupLabels[neighborGroup] ?? '';

		return { label, exhausted, type: neighborGroup };
	}

	function getLoadButtonState(neighborGroup: NeighborGroup): LoadButtonState {
		if (neighborGroup === 'releases' || neighborGroup === 'master_releases') return pagedLoadButtonState(neighborGroup);

		return documentLoadButtonState(neighborGroup);
	}

	function isButtonDisabled(buttonState: LoadButtonState): boolean {
		if (
			!SelectedNode.id
			|| !SelectedNode.attributes
			|| SelectedNode.isBlocked
			|| SelectedNode.isLoading
			|| Crawler.isRunning
			|| !SelectedNode.isEntityDocumentFetched
			|| !SelectedNode.neighborTypes.includes(buttonState.type)
			|| source.session.rateLimit.isRateLimited
		) return true;

		return buttonState.exhausted;
	}
</script>

{#if layout === 'menu'}
	{#each neighborGroups as neighborGroup}
		{const buttonState = $derived(getLoadButtonState(neighborGroup));}
		<button
			type="button"
			class="ui-list-button"
			disabled={isButtonDisabled(buttonState)}
			onclick={() => handleClick(neighborGroup)}
		>
			{buttonState.label}
		</button>
	{/each}
{:else if buttonLayout === 'row'}
	<div class="flex w-full min-w-0 gap-1.5">
		{#each neighborGroups as neighborGroup}
			{const buttonState = $derived(getLoadButtonState(neighborGroup));}
			<NodeLoadButton
				variant={buttonVariant}
				class="min-w-0 flex-1"
				disabled={isButtonDisabled(buttonState)}
				onclick={() => handleClick(neighborGroup)}
			>
				{buttonState.label}
			</NodeLoadButton>
		{/each}
	</div>
{:else}
	{#each neighborGroups as neighborGroup}
		{const buttonState = $derived(getLoadButtonState(neighborGroup));}
		<NodeLoadButton
			variant={buttonVariant}
			disabled={isButtonDisabled(buttonState)}
			onclick={() => handleClick(neighborGroup)}
		>
			{buttonState.label}
		</NodeLoadButton>
	{/each}
{/if}
