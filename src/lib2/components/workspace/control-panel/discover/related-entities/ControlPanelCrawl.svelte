<script lang="ts">
	import { getCrawlNeighbors, runBFSCrawl } from '../../../../../nexus/discogs/crawler';
	import { plugin as source } from '../../../../../plugins/discogs';
	import { crawlState } from '../../../../../nexus/discogs/stores/CrawlState.svelte';
	import SelectedNodeState from '../../../../../nexus/discogs/stores/SelectedNodeState.svelte';

	import NumberInput from '../../../../shared/NumberInput.svelte';

	import type { EntityType } from '../../../../../plugins/discogs';

	const node = $derived(SelectedNodeState);

	const isCrawlableEntityType = $derived(source.constants.crawlableEntityTypes.has(node.attributes?.type as EntityType));
	const crawlNeighbors = $derived(getCrawlNeighbors(node.document!, node.attributes!.type as EntityType));

	const isCrawlDisabled = $derived(
		!node.id
		|| !node.document
		|| !node.attributes
		|| node.isBlocked
		|| !node.isEntityDocumentLoaded
		|| node.isLoading
		|| !isCrawlableEntityType
		|| crawlNeighbors.length === 0
		|| crawlState.isRunning
		|| source.session.rateLimit.isRateLimited
	);

	const crawlButtonLabel = $derived(
		node.attributes?.type === 'artist'
		? 'Crawl artists'
		: node.attributes?.type === 'label'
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
			disabled={crawlState.isRunning}
			bind:value={crawlState.depth}
		/>
	</div>

	<div class="ui-stack flex-1 min-w-0">
		<label class="ui-label" for="crawl-button">Crawl</label>
		{#if crawlState.isRunning}
			<button id="crawl-button" type="button" class="ui-button" onclick={() => crawlState.cancelCrawl()}>
				Stop
			</button>
		{:else}
			<button
				id="crawl-button"
				type="button"
				class="ui-button"
				disabled={isCrawlDisabled}
				onclick={async () => { await runBFSCrawl(node.attributes!) }}
			>
				{crawlButtonLabel}
			</button>
		{/if}
	</div>
</div>
