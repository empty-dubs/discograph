<script lang="ts">
	import { Icon } from 'svelte-awesome';
	import { infoCircle, times } from 'svelte-awesome/icons';

	import { graph } from '../../graph/graph';
	import { crawlState } from '../../nexus/discogs/stores/CrawlState.svelte';
	import { seedFromSearchResult } from '../../nexus/bridge';
	import { plugin as source } from '../../plugins/discogs';

	import NodeTypePill from '../shared/NodeTypePill.svelte';

	import type { EntityType, SearchResult } from '../../plugins/discogs';

	type SearchInfo = {
		id: string;
		text: string;
		tone: 'danger' | 'muted' | 'warning';
		wrap?: boolean;
	}

	const globalError = $state(source.stores.fetchError.message);

	let entityType = $state<EntityType | ''>('');
	let query = $state('');
	let results = $state<SearchResult[]>([]);
	let searchError = $state<string | null>(null);
	let searching = $state(false);
	let showEmptyResultsMessage = $state(false);

	const isSearchBlocked = $derived(
		searching || source.stores.rateLimit.isRateLimited || crawlState.isRunning
	);

	const iconToneClass = $derived(
		searchError || globalError
			? 'text-danger'
			: source.stores.rateLimit.isRateLimited || crawlState.isRunning || showEmptyResultsMessage
				? 'text-warning'
				: 'text-muted'
	);

	const searchInfo = $derived.by(() => {
		const lines: SearchInfo[] = [];

		if (crawlState.isRunning) {
			lines.push({
				id: 'crawl-running',
				text: 'Crawl in progress…',
				tone: 'warning',
				wrap: true
			});
		}

		if (!graph.data.isEmpty || results.length > 0) {
			lines.push({
				id: 'rate-limit',
				text: source.stores.rateLimit.text,
				tone: source.stores.rateLimit.isRateLimited ? 'warning' : 'muted'
			});
		}

		if (source.stores.rateLimit.isRateLimited) {
			lines.push({
				id: 'rate-limit-hint',
				text: 'You may be making too many requests. Wait about a minute to resume exploration.',
				tone: 'warning',
				wrap: true
			});
		}

		if (globalError) {
			lines.push({ id: 'fetch-error', text: globalError, tone: 'danger' });
		}

		if (searchError) {
			lines.push({ id: 'search-error', text: searchError, tone: 'danger' });
		}

		if (showEmptyResultsMessage) {
			lines.push({ id: 'empty-message', text: 'No results found', tone: 'warning' });
		}

		return lines;
	});

	async function submit(event: SubmitEvent) {
		event.preventDefault();

		const trimmed = query.trim();

		if (!trimmed || isSearchBlocked) return;

		searching = true;
		searchError = null;

		try {
			const response = await source.client.search(trimmed, entityType || undefined);

			results = response.results;
			showEmptyResultsMessage = results.length === 0 && !globalError && !searchError;
		} catch (err) {
			results = [];
			searchError = err instanceof Error ? err.message : 'Search failed';
		} finally {
			searching = false;
		}
	}

	function pick(result: SearchResult) {
		if (source.fetch.isBlocked(result.type, result.id)) return;

		seedFromSearchResult(result);
		results = [];
		searchError = null;
	}

	function clearSearch() {
		searchError = null;
		showEmptyResultsMessage = false;
		query = '';
		results = [];
	}

	function handleKeyDown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			event.preventDefault();

			clearSearch();
		}
	}

	$effect(() => {
		if (results.length === 0 && !showEmptyResultsMessage) return;

		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	});
</script>

{const isSubmitDisabled = $derived(isSearchBlocked || !query.trim())}

<form class="relative flex min-w-0 flex-1 flex-wrap items-center gap-2" onsubmit={submit}>
	<label class="sr-only" for="discogs-search">Search Discogs</label>
	<div class="relative min-w-48 flex-1">
		<input
			id="discogs-search"
			class="ui-field w-full pr-9"
			type="search"
			placeholder="Search Discogs…"
			bind:value={query}
			autocomplete="off"
			disabled={isSearchBlocked}
		/>

		{#if query.length > 0}
			<button
				type="button"
				class="text-muted hover:text-gray-200 absolute top-1/2 right-8 -translate-y-1/2 cursor-pointer border-none bg-transparent p-0 text-lg leading-none disabled:cursor-not-allowed disabled:opacity-50"
				aria-label="Clear search"
				disabled={isSearchBlocked}
				onclick={clearSearch}
			>
				<Icon data={times} />
			</button>
		{/if}

		<div class="group absolute top-1/2 right-2 z-[100] -translate-y-1/2">
			<span
				class="hover:text-gray-200 block p-1 {iconToneClass}"
				aria-label="API and search status"
			>
				<Icon data={infoCircle} />
			</span>
			<div
				role="tooltip"
				class="border-border bg-panel pointer-events-none absolute top-full right-0 z-20 mt-2 min-w-max rounded-md border px-3 py-2 text-sm opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
			>
				{#each searchInfo as line (line.id)}
					<p
						class="m-0 {line.wrap ? 'max-w-xs whitespace-normal' : 'whitespace-nowrap'}"
						class:text-muted={line.tone === 'muted'}
						class:text-warning={line.tone === 'warning'}
						class:text-danger={line.tone === 'danger'}
					>
						{line.text}
					</p>
				{:else}
					<p class="text-muted m-0 whitespace-nowrap">Search for an artist, label, or release to begin.</p>
				{/each}
			</div>
		</div>
		{#if results.length > 0}
			<ul
				class="border-border bg-panel absolute top-full z-20 mt-1 max-h-72 w-full min-w-72 overflow-y-auto rounded-md border"
			>
				{#each results as result (result.type + result.id)}
					<li>
						<button
							type="button"
							class="ui-list-button"
							disabled={source.fetch.isBlocked(result.type, result.id)}
							onclick={() => pick(result)}
						>
							<NodeTypePill type={result.type} />
							{source.queries.getEntityDisplayName(result, result.type)}
							{#if result.year}
								<span class="text-muted"> {result.year}</span>
							{/if}
						</button>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
	<select
		class="ui-field w-28"
		aria-label="Entity type"
		bind:value={entityType}
		disabled={isSearchBlocked}
	>
		<option value="">All</option>
		<option value="artist">Artist</option>
		<option value="label">Label</option>
		<option value="release">Release</option>
		<option value="master">Master</option>
	</select>
	<button class="ui-button" type="submit" disabled={isSubmitDisabled}>
		{searching ? 'Searching…' : 'Search'}
	</button>
</form>
