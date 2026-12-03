<script lang="ts">
	import { getCrawlNeighbors, runBFSCrawl } from '../../../../../nexus/discogs/crawler';
	import { plugin as source } from '../../../../../plugins/discogs';
	import { crawlState } from '../../../../../nexus/discogs/stores/CrawlState.svelte';
	import SelectedNodeState from '../../../../../nexus/discogs/stores/SelectedNodeState.svelte';

	import NumberInput from '../../../../shared/NumberInput.svelte';

	const node = $derived(SelectedNodeState);

	const nodeTypeMatchesCrawlMode = $derived(node.attributes?.type === crawlState.entityType);
	const hasNoCrawlNeighbors = $derived(
		node.document && nodeTypeMatchesCrawlMode
		? getCrawlNeighbors(node.document).length === 0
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
		<div class="ui-stack min-w-0">
			<label class="ui-label" for="crawl-mode">Mode</label>
			<select
				id="crawl-mode"
				class="ui-field w-full"
				bind:value={crawlState.mode}
				disabled={crawlState.isRunning}
			>
				<option value="artist-artist">artist-artist</option>
				<option value="label-label">label-label</option>
			</select>
		</div>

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
