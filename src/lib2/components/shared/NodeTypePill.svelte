<script lang="ts">
	import { plugin as source } from '../../plugins/discogs';

	interface Props {
		type: string;
		class?: string;
	}

	let { type, class: className = '' }: Props = $props();
</script>

{const entityPresentation = $derived(source.presentation.entities[type])}
{#if entityPresentation}
	<span
		class="node-type-surface box-border inline-flex w-[4.5rem] shrink-0 items-center justify-center rounded text-sm capitalize {className}"
		style:--badge-color={entityPresentation.color}
	>
		{type}
	</span>
{/if}
