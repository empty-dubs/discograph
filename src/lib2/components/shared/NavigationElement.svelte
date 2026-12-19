<script lang="ts">
	import { plugin as source } from '../../plugins/discogs';

	import { crawlState } from '../../nexus/discogs/stores/CrawlState.svelte';
	import SelectedNodeState from '../../nexus/discogs/stores/SelectedNodeState.svelte';
	import NavigationElementContextMenu from './NavigationElementContextMenu.svelte';
	import EntityTypePill from './EntityTypePill.svelte';

	import type { EntityRepresentation } from '../../plugins/discogs';

	interface Props {
		representation: EntityRepresentation;
		class?: string;
		hasPill?: boolean;
	}

	let { representation, class: className = '', hasPill = true }: Props = $props();

	let menu = $state<{ x: number; y: number } | null>(null);

	function isDisabled(representation: EntityRepresentation): boolean {
		return (
			!representation.externalId
			|| !representation.entityType
			|| source.fetch.isBlocked(representation.entityType, representation.externalId)
			|| SelectedNodeState.isLoading
			|| crawlState.isRunning
			|| source.session.rateLimit.isRateLimited
		)

	}

	function openMenu(event: MouseEvent) {
		if (isDisabled(representation)) return;

		event.preventDefault();

		menu = { x: event.clientX, y: event.clientY };
	}

	function closeMenu() {
		menu = null;
	}
</script>

<button
	type="button"
	class="ui-list-button flex items-center gap-2 {className}"
	disabled={isDisabled(representation)}
	aria-haspopup="menu"
	onclick={openMenu}
	oncontextmenu={openMenu}
>
	{#if hasPill && representation.entityType}
		<EntityTypePill type={representation.entityType} />
	{/if}
	<span class="min-w-0 truncate">{representation.label}</span>
</button>

{#if menu}
	<NavigationElementContextMenu {representation} x={menu.x} y={menu.y} onClose={closeMenu} />
{/if}
