<script lang="ts">
	import { plugin as source } from '../../plugins/discogs';

	import { crawlState } from '../../nexus/discogs/stores/CrawlState.svelte';
	import SelectedNodeState from '../../nexus/discogs/stores/SelectedNodeState.svelte';
	import NodeLoadButton from './NodeLoadButton.svelte';

	import type { NeighborGroup } from '../../plugins/discogs';

	type LoadButtonState = {
		label: string;
		loaded: boolean;
		exhausted: boolean;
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

	const node = $derived(SelectedNodeState);

	function handleClick(neighborGroup: NeighborGroup) {
		void node.runPatch(neighborGroup);
		onAction?.();
	}

	function pagedLoadButtonState(neighborGroup: NeighborGroup): LoadButtonState {
		const loaded = node.hasPagedDocument(neighborGroup);
		const label = loaded
			? `Load more ${neighborGroup === 'master_releases' ? 'master releases' : 'releases'}`
			: source.constants.neighborGroupLabels[neighborGroup] ?? '';

		return {
			label,
			loaded,
			exhausted: loaded && !node.hasMorePages(neighborGroup),
			type: neighborGroup
		};
	}

	function documentLoadButtonState(neighborGroup: NeighborGroup): LoadButtonState {
		const loaded = node.isNeighborGroupExhausted(neighborGroup);
		const label = source.constants.neighborGroupLabels[neighborGroup] ?? '';

		return { label, loaded, exhausted: loaded, type: neighborGroup };
	}

	function getLoadButtonState(neighborGroup: NeighborGroup): LoadButtonState {
		if (neighborGroup === 'releases') return pagedLoadButtonState('releases');
		if (neighborGroup === 'master_releases') return pagedLoadButtonState('master_releases');

		return documentLoadButtonState(neighborGroup);
	}

	function isButtonDisabled(buttonState: LoadButtonState): boolean {
		if (
			!node.id
			|| !node.attributes
			|| node.isBlocked
			|| node.isLoading
			|| crawlState.isRunning
			|| !node.isEntityDocumentLoaded
			|| !node.neighborTypes.includes(buttonState.type)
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
