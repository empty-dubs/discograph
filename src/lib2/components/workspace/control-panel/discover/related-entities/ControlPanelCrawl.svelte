<script lang="ts">
	import { getCrawlNeighbors, runBFSCrawl } from '../../../../../nexus/discogs/crawler';
	import { plugin as source } from '../../../../../plugins/discogs';

	import Crawler from '../../../../../nexus/discogs/stores/CrawlState.svelte';
	import SelectedNode from '../../../../../nexus/discogs/stores/SelectedNodeState.svelte';

	import NumberInput from '../../../../shared/NumberInput.svelte';

	const isCrawlableEntityType = $derived(source.constants.crawlableEntityTypes.has(SelectedNode.representation!.type));
	const crawlNeighbors = $derived(getCrawlNeighbors(SelectedNode.document!, SelectedNode.representation!.type));

	const isCrawlDisabled = $derived(
		!SelectedNode.id
		|| !SelectedNode.document
		|| !SelectedNode.representation
		|| SelectedNode.isBlocked
		|| !SelectedNode.isEntityDocumentFetched
		|| SelectedNode.isLoading
		|| !isCrawlableEntityType
		|| crawlNeighbors.length === 0
		|| Crawler.isRunning
		|| source.session.rateLimit.isRateLimited
	);

	const crawlButtonLabel = $derived(
		SelectedNode.representation?.type === 'artist'
			? 'Crawl artists'
			: SelectedNode.representation?.type === 'label'
				? 'Crawl labels'
				: 'Crawl'
	);
</script>

<div class="flex w-full min-w-0 items-end gap-3" role="group" aria-label="Crawl settings">
	<div class="flex-1">
		<NumberInput
			id="crawl-depth"
			label="Depth"
			max={5}
			disabled={Crawler.isRunning}
			bind:value={Crawler.depth}
		/>
	</div>

	<div class="ui-stack flex-1 min-w-0">
		<label class="ui-label" for="crawl-button">Crawl</label>
		{#if Crawler.isRunning}
			<button id="crawl-button" type="button" class="ui-button" onclick={() => Crawler.cancelCrawl()}>
				Stop
			</button>
		{:else}
			<button
				id="crawl-button"
				type="button"
				class="ui-button"
				disabled={isCrawlDisabled}
				onclick={async () => { await runBFSCrawl(SelectedNode.representation!) }}
			>
				{crawlButtonLabel}
			</button>
		{/if}
	</div>
</div>
