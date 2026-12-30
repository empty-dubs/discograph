<script lang="ts">
	import { getCrawlNeighbors, runBFSCrawl } from '../../../../../nexus/discogs/crawler';
	import { plugin as source } from '../../../../../plugins/discogs';

	import Crawler from '../../../../../nexus/discogs/stores/CrawlState.svelte';
	import SelectedNode from '../../../../../nexus/discogs/stores/SelectedNodeState.svelte';

	import NumberInput from '../../../../shared/NumberInput.svelte';

	import type { EntityType, IEntityRepresentation } from '../../../../../plugins/discogs';

	const isCrawlableEntityType = $derived(source.constants.crawlableEntityTypes.has(SelectedNode.attributes?.type as EntityType));
	const crawlNeighbors = $derived(getCrawlNeighbors(SelectedNode.document!, SelectedNode.attributes!.type as EntityType));

	const isCrawlDisabled = $derived(
		!SelectedNode.id
		|| !SelectedNode.document
		|| !SelectedNode.attributes
		|| SelectedNode.isBlocked
		|| !SelectedNode.isEntityDocumentLoaded
		|| SelectedNode.isLoading
		|| !isCrawlableEntityType
		|| crawlNeighbors.length === 0
		|| Crawler.isRunning
		|| source.session.rateLimit.isRateLimited
	);

	const crawlButtonLabel = $derived(
		SelectedNode.attributes?.type === 'artist'
		? 'Crawl artists'
		: SelectedNode.attributes?.type === 'label'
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
				onclick={async () => { await runBFSCrawl(SelectedNode.attributes! as IEntityRepresentation) }}
			>
				{crawlButtonLabel}
			</button>
		{/if}
	</div>
</div>
