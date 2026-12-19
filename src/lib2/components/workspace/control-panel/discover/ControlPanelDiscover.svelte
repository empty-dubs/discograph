<script lang="ts">
	import { CONTROL_PANEL_INFO_TEXT } from '../constants';

	import { crawlState } from '../../../../nexus/discogs/stores/CrawlState.svelte';
	import SelectedNodeState from '../../../../nexus/discogs/stores/SelectedNodeState.svelte';
	import ControlPanelContent from '../ControlPanelContent.svelte';
	import ControlPanelCrawl from './related-entities/ControlPanelCrawl.svelte';
	import ControlPanelExplore from './explore/ControlPanelExplore.svelte';
	import ControlPanelRelatedEntities from './related-entities/ControlPanelRelatedEntities.svelte';
	import ControlPanelReleases from './related-entities/ControlPanelReleases.svelte';
	import LoadingIcon from '../LoadingIcon.svelte';

	type DiscoverSubTabId = 'explore' | 'crawl' | 'related-entities' | 'releases';

	const node = $derived(SelectedNodeState);

	let activeTab = $state<DiscoverSubTabId>('explore');
</script>

<div class="flex h-full min-h-0 gap-4">
	<div role="tablist" aria-label="Discover sections" class="control-panel-subtabs overflow-y-auto overflow-x-hidden">
		<button
			type="button"
			role="tab"
			id="discover-subtab-explore"
			class="ui-tab {activeTab === 'explore' ? 'ui-tab-active-left' : 'ui-tab-inactive-left'}"
			aria-selected={activeTab === 'explore'}
			aria-controls="discover-panel-explore"
			onclick={() => (activeTab = 'explore')}
		>
			<span class="control-panel-subtab-inner">
				<span class="control-panel-subtab-icon-slot">
					{#if node.isLoading}
						<LoadingIcon />
					{/if}
				</span>
				Explore
			</span>
		</button>
		<button
			type="button"
			role="tab"
			id="discover-subtab-crawl"
			class="ui-tab {activeTab === 'crawl' ? 'ui-tab-active-left' : 'ui-tab-inactive-left'}"
			aria-selected={activeTab === 'crawl'}
			aria-controls="discover-panel-crawl"
			onclick={() => (activeTab = 'crawl')}
		>
			<span class="control-panel-subtab-inner">
				<span class="control-panel-subtab-icon-slot">
					{#if crawlState.isRunning}
						<LoadingIcon />
					{/if}
				</span>
				Crawl
			</span>
		</button>
		<button
			type="button"
			role="tab"
			id="discover-subtab-related-entities"
			class="ui-tab {activeTab === 'related-entities' ? 'ui-tab-active-left' : 'ui-tab-inactive-left'}"
			aria-selected={activeTab === 'related-entities'}
			aria-controls="discover-panel-related-entities"
			onclick={() => (activeTab = 'related-entities')}
		>
			<span class="control-panel-subtab-inner">
				<span class="control-panel-subtab-icon-slot"></span>
				Related
			</span>
		</button>
		<button
			type="button"
			role="tab"
			id="discover-subtab-releases"
			class="ui-tab {activeTab === 'releases' ? 'ui-tab-active-left' : 'ui-tab-inactive-left'}"
			aria-selected={activeTab === 'releases'}
			aria-controls="discover-panel-releases"
			onclick={() => (activeTab = 'releases')}
		>
			<span class="control-panel-subtab-inner">
				<span class="control-panel-subtab-icon-slot">
					{#if node.isLoading}
						<LoadingIcon />
					{/if}
				</span>
				Releases
			</span>
		</button>
	</div>

	<div class="grid min-h-0 min-w-0 flex-1">
		<div
			role="tabpanel"
			id="discover-panel-explore"
			aria-labelledby="discover-subtab-explore"
			aria-hidden={activeTab !== 'explore'}
			class="col-start-1 row-start-1 h-full min-h-0 {activeTab !== 'explore' ? 'hidden' : ''}"
		>
			<ControlPanelContent helperText={CONTROL_PANEL_INFO_TEXT.discover.explore}>
				<ControlPanelExplore />
			</ControlPanelContent>
		</div>
		<div
			role="tabpanel"
			id="discover-panel-crawl"
			aria-labelledby="discover-subtab-crawl"
			aria-hidden={activeTab !== 'crawl'}
			class="col-start-1 row-start-1 h-full min-h-0 {activeTab !== 'crawl' ? 'hidden' : ''}"
		>
			<ControlPanelContent helperText={CONTROL_PANEL_INFO_TEXT.discover.crawl}>
				<ControlPanelCrawl />
			</ControlPanelContent>
		</div>
		<div
			role="tabpanel"
			id="discover-panel-related-entities"
			aria-labelledby="discover-subtab-related-entities"
			aria-hidden={activeTab !== 'related-entities'}
			class="col-start-1 row-start-1 h-full min-h-0 {activeTab !== 'related-entities' ? 'hidden' : ''}"
		>
			<ControlPanelContent helperText={CONTROL_PANEL_INFO_TEXT.discover.related}>
				{#key node.id}
					<ControlPanelRelatedEntities />
				{/key}
			</ControlPanelContent>
		</div>
		<div
			role="tabpanel"
			id="discover-panel-releases"
			aria-labelledby="discover-subtab-releases"
			aria-hidden={activeTab !== 'releases'}
			class="col-start-1 row-start-1 h-full min-h-0 {activeTab !== 'releases' ? 'hidden' : ''}"
		>
			<ControlPanelContent helperText={CONTROL_PANEL_INFO_TEXT.discover.releases}>
				<ControlPanelReleases />
			</ControlPanelContent>
		</div>
	</div>
</div>
