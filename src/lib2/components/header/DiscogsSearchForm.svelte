<script lang="ts">
	import { Icon } from 'svelte-awesome';
	import { infoCircle, times } from 'svelte-awesome/icons';

	import { plugin as source } from '../../plugins/discogs';

	import NodeTypePill from '../shared/NodeTypePill.svelte';
	import { searchState as search } from '../../nexus/discogs/stores/SearchState.svelte';

	interface Props {
		part: 'actions' | 'input';
	}

	let { part }: Props = $props();

	const SEARCH_FORM_ID = 'discogs-search';
	const EMPTY_HINT_ID = 'discogs-search-empty-hint';

	const typeOptions: { value: typeof search.entityType; label: string }[] = [
		{ value: '', label: 'All types' },
		{ value: 'artist', label: 'Artist' },
		{ value: 'label', label: 'Label' },
		{ value: 'release', label: 'Release' },
		{ value: 'master', label: 'Master' }
	];

	function handleKeyDown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			event.preventDefault();

			search.clear();
		}
	}

	// Handle escape key to clear search
	$effect(() => {
		if (part !== 'input') return;

		if (search.results.length === 0 && !search.showEmptyResultsMessage) return;

		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	});

	// Clear results if query is empty
	$effect(() => {
		if (part !== 'input') return;

		if (search.query.trim() === '') search.clearResults();
	});
</script>

{#if part === 'input'}
	<form
		id={SEARCH_FORM_ID}
		class="hidden min-w-0 flex-1 sufficient:block"
		onsubmit={(event) => search.submit(event)}
	>
		<div class="relative min-w-0">
			<input
				type="search"
				aria-label="Search Discogs"
				class="ui-field discogs-search-input w-full pr-9 {search.showEmptyResultsMessage ? 'ring-1 ring-warning/50' : ''}"
				class:pr-14={search.query.length > 0}
				placeholder="Search Discogs…"
				bind:value={search.query}
				autocomplete="off"
				disabled={search.isSearchBlocked}
				aria-invalid={search.showEmptyResultsMessage ? true : undefined}
				aria-describedby={search.showEmptyResultsMessage ? EMPTY_HINT_ID : undefined}
			/>

			{#if search.query.length > 0}
				<button
					type="button"
					class="text-muted hover:text-gray-200 absolute top-1/2 right-8 -translate-y-1/2 cursor-pointer border-none bg-transparent p-0 text-lg leading-none disabled:cursor-not-allowed disabled:opacity-50"
					aria-label="Clear search"
					disabled={search.isSearchBlocked}
					onclick={() => search.clear()}
				>
					<Icon data={times} />
				</button>
			{/if}

			<div class="group absolute top-1/2 right-2 z-[100] -translate-y-1/2">
				<span
					class="hover:text-gray-200 block p-1 {search.iconToneClass}"
					aria-label="API and search status"
				>
					<Icon data={infoCircle} />
				</span>
				<div
					role="tooltip"
					class="border-border bg-panel pointer-events-none absolute top-full right-0 z-[100] mt-2 min-w-max rounded-md border px-3 py-2 text-sm opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
				>
					{#each search.searchInfo as line (line.id)}
						<p
							class="m-0 {line.wrap ? 'max-w-xs whitespace-normal' : 'whitespace-nowrap'}"
							class:text-muted={line.tone === 'muted'}
							class:text-warning={line.tone === 'warning'}
							class:text-danger={line.tone === 'danger'}
						>
							{line.text}
						</p>
					{:else}
						<p class="text-muted m-0 whitespace-nowrap">
							Search for an artist, label, or release to begin.
						</p>
					{/each}
				</div>
			</div>

			{#if search.results.length > 0}
				<ul
					class="border-border bg-panel absolute top-full right-0 left-0 z-50 mt-2 max-h-40 overflow-y-auto rounded-md border shadow-lg"
				>
					{#each search.results as result (result.type + result.id)}
						<li class="border-border border-t first:border-t-0">
							<button
								type="button"
								class="ui-list-button flex items-center gap-2"
								disabled={source.fetch.isBlocked(result.type, result.id)}
								onclick={() => search.select(result)}
							>
								<NodeTypePill type={result.type} />
								<span class="min-w-0 flex-1 truncate">
									{source.queries.getEntityDisplayName(result, result.type)}
								</span>
								{#if result.year}
									<span class="text-muted shrink-0 text-sm">{result.year}</span>
								{/if}
							</button>
						</li>
					{/each}
				</ul>
			{:else if search.showEmptyResultsMessage && search.query.trim() !== ''}
				<div
					id={EMPTY_HINT_ID}
					role="status"
					aria-live="polite"
					class="border-border bg-panel absolute top-full right-0 left-0 z-50 mt-2 rounded-md border px-3 py-2 text-sm shadow-lg"
				>
					<p class="text-muted m-0">No results found for “{search.query}”.</p>
				</div>
			{/if}
		</div>
	</form>
{:else}
	<div
		class="hidden w-full min-w-0 items-center justify-start gap-2 sufficient:col-start-2 sufficient:flex"
	>
		<select
			form={SEARCH_FORM_ID}
			class="ui-field discogs-search-field min-w-0 flex-1 cursor-pointer text-center disabled:cursor-not-allowed"
			aria-label="Entity type"
			bind:value={search.entityType}
			disabled={search.isSearchBlocked}
		>
			{#each typeOptions as option (option.label)}
				<option value={option.value}>{option.label}</option>
			{/each}
		</select>

		<button
			type="submit"
			form={SEARCH_FORM_ID}
			class="ui-button inline-flex flex-1 items-center justify-center"
			disabled={search.isSubmitDisabled}
		>
			{search.searching ? 'Searching…' : 'Search'}
		</button>
	</div>
{/if}

<style>
	.discogs-search-input::-webkit-search-cancel-button {
		-webkit-appearance: none;
		appearance: none;
	}

	.discogs-search-input::-ms-clear {
		display: none;
	}

	select.discogs-search-field {
		appearance: auto;
		line-height: 1.25rem;
	}
</style>