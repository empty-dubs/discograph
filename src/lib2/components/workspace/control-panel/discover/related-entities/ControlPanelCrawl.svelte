<script lang="ts">
	import { getCrawlNeighbors, runBFSCrawl } from '../../../../../nexus/discogs/crawler';
	import { plugin as source } from '../../../../../plugins/discogs';
	import { crawlState } from '../../../../../nexus/discogs/stores/CrawlState.svelte';
	import SelectedNodeState from '../../../../../nexus/discogs/stores/SelectedNodeState.svelte';

	import NumberInput from '../../../../shared/NumberInput.svelte';
	import SelectMenu from '../../../../shared/SelectMenu.svelte';

	import type { EntityType } from '../../../../../plugins/discogs';

	const node = $derived(SelectedNodeState);

	const nodeTypeMatchesCrawlMode = $derived(node.attributes?.type === crawlState.entityType);
	const hasNoCrawlNeighbors = $derived(
		node.document && node.attributes && nodeTypeMatchesCrawlMode
		? getCrawlNeighbors(node.document, node.attributes.type as EntityType).length === 0
		: true
	);

	const isCrawlDisabled = $derived(
		!node.id
		|| !node.document
		|| !node.attributes
		|| node.isBlocked
		|| !node.isEntityDocumentLoaded
		|| node.isLoading
		|| !nodeTypeMatchesCrawlMode
		|| hasNoCrawlNeighbors
		|| crawlState.isRunning
		|| source.stores.rateLimit.isRateLimited
	);

	$effect(() => {
		if (crawlState.isRunning) return;

		if (node.attributes?.type === 'artist') crawlState.mode = 'artist-artist';
		else if (node.attributes?.type === 'label') crawlState.mode = 'label-label';
	});
</script>

<div class="flex w-full min-w-0 flex-col gap-3" role="group" aria-label="Crawl settings">
	<div class="grid min-w-0 grid-cols-2 gap-3">
		<SelectMenu
			id="crawl-mode"
			label="Mode"
			bind:value={crawlState.mode}
			disabled={crawlState.isRunning}
			options={[
				{ value: 'artist-artist', label: 'artist-artist' },
				{ value: 'label-label', label: 'label-label' }
			]}
		/>

		<div class="min-w-0">
			<NumberInput
				id="crawl-depth"
				label="Depth"
				max={5}
				disabled={crawlState.isRunning}
				bind:value={crawlState.depth}
			/>
		</div>
	</div>

	{#if crawlState.isRunning}
		<button type="button" class="ui-button w-full" onclick={() => crawlState.cancelCrawl()}>
			Stop
		</button>
	{:else}
		<button
			type="button"
			class="ui-button w-full"
			disabled={isCrawlDisabled}
			onclick={async () => { await runBFSCrawl(node.attributes!) }}>
			Crawl
		</button>
	{/if}
</div>
