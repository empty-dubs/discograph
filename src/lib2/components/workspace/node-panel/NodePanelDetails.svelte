<script lang="ts">
	import { Icon } from 'svelte-awesome';
	import { fileText, infoCircle, link, list } from 'svelte-awesome/icons';

	import { NODE_PANEL_ACCORDION_KEY } from '../../shared/accordion-context';
	import { setAccordion } from '../../shared/accordion.svelte';

	import NodePanelInfo from './NodePanelInfo.svelte';
	import NodePanelNotes from './NodePanelNotes.svelte';
	import NodePanelTrackList from './NodePanelTrackList.svelte';
	import NodePanelUrlList from './NodePanelUrlList.svelte';

	import SelectedNode from '../../../nexus/discogs/stores/SelectedNodeState.svelte';

	type TabId = 'info' | 'notes' | 'links' | 'tracks';

	setAccordion(NODE_PANEL_ACCORDION_KEY);

	const entityInfo = $derived(SelectedNode.info);

	const notes = $derived(entityInfo?.notes);
	const profile = $derived(entityInfo?.profile);
	const tracks = $derived(entityInfo?.trackList ?? []);
	const websites = $derived(entityInfo?.websites ?? []);

	const showNotes = $derived(Boolean(notes));
	const showProfile = $derived(Boolean(profile));
	const showTracks = $derived(tracks.length > 0);
	const showWebsites	 = $derived(websites.length > 0);

	const showLinksTab = $derived(showWebsites);
	const showNotesTab = $derived(showProfile || showNotes);
	const showTracksTab = $derived(showTracks);

	const visibleTabs = $derived.by((): TabId[] => {
		const tabs: TabId[] = [];

		if (entityInfo) tabs.push('info');
		if (showLinksTab) tabs.push('links');
		if (showNotesTab) tabs.push('notes');
		if (showTracksTab) tabs.push('tracks');

		return tabs;
	});

	const primaryTab = $state<TabId>('info');

	let activeTab = $derived(visibleTabs.includes(primaryTab) ? primaryTab : (visibleTabs[0] ?? 'info'));

	function selectTab(id: TabId) {
		activeTab = id;

		if (id === 'notes' && showProfile && !SelectedNode.isEntityDocumentLoading) {
			void SelectedNode.fetchProfile();
		}
	}
</script>

{#snippet nodePanelText(message: string)}
	<div class="flex min-h-0 flex-1 flex-col items-center justify-center px-4 text-center">
		<p class="text-muted m-0 text-sm">{message}</p>
	</div>
{/snippet}

{#if SelectedNode.isEntityDocumentLoading && !entityInfo}
	{@render nodePanelText('Loading node information...')}
{:else if SelectedNode.isEntityDocumentFailed || SelectedNode.isBlocked}
	{@render nodePanelText('Failed to load information.')}
{:else if !SelectedNode.isEntityDocumentLoaded}
	{@render nodePanelText('Select a node to view information.')}
{:else}
	<div
		class="border-border bg-panel sticky top-0 z-10 -mx-1 mb-2 shrink-0 border-b px-1 {visibleTabs.length > 1
			? 'flex items-start gap-1'
			: ''}"
		role="tablist"
		aria-label="Node details sections"
		aria-orientation="horizontal"
	>
		{#if entityInfo}
			<button
				type="button"
				role="tab"
				id="node-panel-tab-trigger-info"
				aria-selected={activeTab === 'info'}
				aria-controls="node-panel-tab-panel-info"
				tabindex={activeTab === 'info' ? 0 : -1}
				title="Info"
				class="ui-tab {activeTab === 'info' ? 'ui-tab-active-bottom' : 'ui-tab-inactive-bottom'}"
				onclick={() => selectTab('info')}
			>
				<span class="control-panel-subtab-inner">
					<span class="control-panel-subtab-icon-slot">
						<Icon data={infoCircle} class="inline-block shrink-0" scale={0.875} />
					</span>
					Info
				</span>
			</button>
		{/if}
		{#if showTracksTab}
			<button
				type="button"
				role="tab"
				id="node-panel-tab-trigger-tracks"
				aria-selected={activeTab === 'tracks'}
				aria-controls="node-panel-tab-panel-tracks"
				tabindex={activeTab === 'tracks' ? 0 : -1}
				title="Tracks"
				class="ui-tab {activeTab === 'tracks' ? 'ui-tab-active-bottom' : 'ui-tab-inactive-bottom'}"
				onclick={() => selectTab('tracks')}
			>
				<span class="control-panel-subtab-inner">
					<span class="control-panel-subtab-icon-slot">
						<Icon data={list} class="inline-block shrink-0" scale={0.875} />
					</span>
					Tracks
				</span>
			</button>
		{/if}
		{#if showNotesTab}
			<button
				type="button"
				role="tab"
				id="node-panel-tab-trigger-notes"
				aria-selected={activeTab === 'notes'}
				aria-controls="node-panel-tab-panel-notes"
				tabindex={activeTab === 'notes' ? 0 : -1}
				title="Notes"
				class="ui-tab {activeTab === 'notes'
					? 'ui-tab-active-bottom'
					: 'ui-tab-inactive-bottom'}"
				onclick={() => selectTab('notes')}
			>
				<span class="control-panel-subtab-inner">
					<span class="control-panel-subtab-icon-slot">
						<Icon data={fileText} class="inline-block shrink-0" scale={0.875} />
					</span>
					Notes
				</span>
			</button>
		{/if}
		{#if showLinksTab}
			<button
				type="button"
				role="tab"
				id="node-panel-tab-trigger-links"
				aria-selected={activeTab === 'links'}
				aria-controls="node-panel-tab-panel-links"
				tabindex={activeTab === 'links' ? 0 : -1}
				title="Links"
				class="ui-tab {activeTab === 'links' ? 'ui-tab-active-bottom' : 'ui-tab-inactive-bottom'}"
				onclick={() => selectTab('links')}
			>
				<span class="control-panel-subtab-inner">
					<span class="control-panel-subtab-icon-slot">
						<Icon data={link} class="inline-block shrink-0" scale={0.875} />
					</span>
					Links
				</span>
			</button>
		{/if}
	</div>

	{#if activeTab === 'info' && entityInfo}
		<div
			id="node-panel-tab-panel-info"
			role="tabpanel"
			aria-labelledby="node-panel-tab-trigger-info"
			tabindex="0"
			class="overflow-y-auto"
		>
			<NodePanelInfo/>
		</div>
	{/if}

	{#if activeTab === 'tracks' && showTracksTab && entityInfo}
		<div
			id="node-panel-tab-panel-tracks"
			role="tabpanel"
			aria-labelledby="node-panel-tab-trigger-tracks"
			tabindex="0"
			class="overflow-y-auto"
		>
			<NodePanelTrackList/>
		</div>
	{/if}

	{#if activeTab === 'notes' && showNotesTab}
		<div
			id="node-panel-tab-panel-notes"
			role="tabpanel"
			aria-labelledby="node-panel-tab-trigger-notes"
			tabindex="0"
			class="overflow-y-auto"
		>
			<NodePanelNotes />
		</div>
	{/if}

	{#if activeTab === 'links' && showLinksTab}
		<div
			id="node-panel-tab-panel-links"
			role="tabpanel"
			aria-labelledby="node-panel-tab-trigger-links"
			tabindex="0"
			class="overflow-y-auto"
		>
			<NodePanelUrlList/>
		</div>
	{/if}
{/if}
