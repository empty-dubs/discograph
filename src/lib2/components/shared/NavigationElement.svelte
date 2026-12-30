<script lang="ts">
	import { plugin as source } from '../../plugins/discogs';

	import { crawlState } from '../../nexus/discogs/stores/CrawlState.svelte';
	import SelectedNodeState from '../../nexus/discogs/stores/SelectedNodeState.svelte';
	import NavigationElementContextMenu from './NavigationElementContextMenu.svelte';
	import EntityTypePill from './EntityTypePill.svelte';

	import type { IEntityRepresentation } from '../../plugins/discogs';

	interface Props {
		representation: IEntityRepresentation;
		class?: string;
		hasPill?: boolean;
	}

	let { representation, class: className = '', hasPill = true }: Props = $props();

	let menu = $state<{ x: number; y: number } | null>(null);

	function isDisabled(representation: IEntityRepresentation): boolean {
		return (
			!representation.externalId
			|| !representation.type
			|| representation.isBlocked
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
	{#if hasPill && representation.type}
		<EntityTypePill type={representation.type} />
	{/if}
	<span class="min-w-0 flex-1 truncate">{representation.label}</span>
	{#if representation.metadata}
		<span class="text-muted shrink-0 text-sm">
			{representation.metadata}
		</span>
	{/if}
</button>

{#if menu}
	<NavigationElementContextMenu {representation} x={menu.x} y={menu.y} onClose={closeMenu} />
{/if}
