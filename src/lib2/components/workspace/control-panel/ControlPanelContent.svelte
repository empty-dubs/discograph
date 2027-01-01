<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		helperText: readonly string[];
		children: Snippet;
	}

	let { helperText, children }: Props = $props();
</script>

<div class="flex h-full min-h-0 gap-2">
	<div class="scroll-pane min-h-0 min-w-0 flex-[3] basis-0">
		{@render children()}
	</div>
	<aside
		class="ui-helper-column scroll-pane min-h-0 min-w-0 flex-1 basis-0 pr-3"
		aria-label="Help"
	>
		{#each helperText as paragraph}
			<p class="text-muted m-0 pb-2 text-sm leading-relaxed">{paragraph}</p>
		{/each}
	</aside>
</div>
