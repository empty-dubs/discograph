<script lang="ts">
	import { setContext } from 'svelte';

	import { NODE_PANEL_ACCORDION_KEY } from '../../shared/accordion-context';
	import NavigationActions from '../../shared/NavigationActions.svelte';
	import NodePanelDetails from './NodePanelDetails.svelte';
	import SelectedNodeState from '../../../nexus/discogs/stores/SelectedNodeState.svelte';

	import type { Accordion } from '../../shared/accordion-context';

	const node = $derived(SelectedNodeState);

	let openSectionId = $state<string | null>(null);

	const accordion: Accordion = {
		get openSectionId() {
			return openSectionId;
		},
		toggle(id: string) {
			openSectionId = openSectionId === id ? null : id;
		},
		isOpen(id: string) {
			return openSectionId === id;
		},
		setOpenSectionId(id: string | null) {
			openSectionId = id;
		}
	};

	setContext(NODE_PANEL_ACCORDION_KEY, accordion);
</script>

<aside class="bg-panel flex h-full min-h-0 flex-col rounded-lg px-4 py-0 overflow-hidden">
	{#if node.id}
		<div class="min-h-0 flex-1 flex flex-col overflow-hidden">
			<NodePanelDetails/>
		</div>
	{/if}

	{#if node.representation}
		<div class="border-border/50 border-t pt-2 pb-2 shrink-0">
			<NavigationActions representation={node.representation} layout="panel" />
		</div>
	{/if}
</aside>
