<script lang="ts">
	import { Icon } from 'svelte-awesome';
	import { github } from 'svelte-awesome/icons';

	import { discogsUrl, githubUrl } from '../../data/pageLinks.ts';

	import DiscogsSearchForm from './DiscogsSearchForm.svelte';
</script>

<header
	class="flex flex-wrap items-start gap-4 sufficient:grid sufficient:grid-cols-[minmax(0,1fr)_280px] sufficient:items-end"
>
	<div class="flex min-w-0 items-end gap-4 sufficient:col-start-1">
		<div class="shrink-0">
			<div class="flex items-center gap-2">
				<h1 class="m-0 text-2xl font-bold">Discograph</h1>
				<a
					href={githubUrl}
					target="_blank"
					rel="noopener noreferrer"
					aria-label="Discograph on GitHub"
					class="text-muted hover:text-gray-200 shrink-0"
				>
					<Icon data={github} scale={1.25} />
				</a>
			</div>
			<p class="text-muted mt-1 mb-0 text-sm">
				Explore
				<a
					href={discogsUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="underline hover:text-gray-200">Discogs</a
				>
				entity relationships
			</p>
		</div>

		<DiscogsSearchForm part="input" />
	</div>

	<DiscogsSearchForm part="actions" />
</header>
