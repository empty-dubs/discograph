<script lang="ts">
	import { Icon } from 'svelte-awesome';
	import { infoCircle, times } from 'svelte-awesome/icons';

	import EntityTypePill from '../shared/EntityTypePill.svelte';
	import SelectMenu from '../shared/SelectMenu.svelte';
	import Search from '../../nexus/discogs/stores/SearchState.svelte';

	interface Props {
		part: 'actions' | 'input';
	}

	let { part }: Props = $props();

	const SEARCH_FORM_ID = 'discogs-search';
	const EMPTY_HINT_ID = 'discogs-search-empty-hint';

	const typeOptions: { value: typeof Search.entityType; label: string }[] = [
		{ value: '', label: 'All types' },
		{ value: 'artist', label: 'Artist' },
		{ value: 'label', label: 'Label' },
		{ value: 'release', label: 'Release' },
		{ value: 'master', label: 'Master' }
	];

	function handleKeyDown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			event.preventDefault();

			Search.clear();
		}
	}

	// Handle escape key to clear search
	$effect(() => {
		if (part !== 'input') return;

		if (Search.results.length === 0 && !Search.showEmptyResultsMessage) return;

		document.addEventListener('keydown', handleKeyDown);

		return () => document.removeEventListener('keydown', handleKeyDown);
	});

	// Clear results if query is empty
	$effect(() => {
		if (part !== 'input') return;

		if (Search.query.trim() === '') Search.clearResults();
	});
</script>

{#if part === 'input'}
	<form
		id={SEARCH_FORM_ID}
		class="hidden min-w-0 flex-1 sufficient:block"
		onsubmit={(event) => Search.submit(event)}
	>
		<div class="relative min-w-0">
			<input
				type="search"
				aria-label="Search Discogs"
				class="ui-field discogs-search-input w-full pr-9 {Search.showEmptyResultsMessage ? 'ring-1 ring-warning/50' : ''}"
				class:pr-14={Search.query.length > 0}
				placeholder="Search Discogs…"
				bind:value={Search.query}
				autocomplete="off"
				disabled={Search.isSearchBlocked}
				aria-invalid={Search.showEmptyResultsMessage ? true : undefined}
				aria-describedby={Search.showEmptyResultsMessage ? EMPTY_HINT_ID : undefined}
			/>

			{#if Search.query.length > 0}
				<button
					type="button"
					class="text-muted hover:text-gray-200 absolute top-1/2 right-8 -translate-y-1/2 cursor-pointer border-none bg-transparent p-0 text-lg leading-none disabled:cursor-not-allowed disabled:opacity-50"
					aria-label="Clear search"
					disabled={Search.isSearchBlocked}
					onclick={() => Search.clear()}
				>
					<Icon data={times} />
				</button>
			{/if}

			<div class="group absolute top-1/2 right-2 z-[100] -translate-y-1/2">
				<span
					class="hover:text-gray-200 block p-1 {Search.iconToneClass}"
					aria-label="API and search status"
				>
					<Icon data={infoCircle} />
				</span>
				<div
					role="tooltip"
					class="border-border bg-panel pointer-events-none absolute top-full right-0 z-[100] mt-2 min-w-max rounded-md border px-3 py-2 text-sm opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
				>
					{#each Search.searchInfo as line}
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

			{#if Search.results.length > 0}
				<ul
					class="border-border bg-panel absolute top-full right-0 left-0 z-50 mt-2 max-h-40 overflow-y-auto rounded-md border shadow-lg"
				>
					{#each Search.results as result}
						<li class="border-border border-t first:border-t-0">
							<button
								type="button"
								class="ui-list-button flex items-center gap-2"
								disabled={result.isBlocked}
								onclick={() => Search.select(result)}
							>
								<EntityTypePill type={result.type} />
								<span class="min-w-0 flex-1 truncate">
									{result.label}
								</span>
								{#if result.metadata}
									<span class="text-muted shrink-0 text-sm">
										{result.metadata}
									</span>
								{/if}
							</button>
						</li>
					{/each}
				</ul>
			{:else if Search.showEmptyResultsMessage && Search.query.trim() !== ''}
				<div
					id={EMPTY_HINT_ID}
					role="status"
					aria-live="polite"
					class="border-border bg-panel absolute top-full right-0 left-0 z-50 mt-2 rounded-md border px-3 py-2 text-sm shadow-lg"
				>
					<p class="text-muted m-0">No results found for “{Search.query}”.</p>
				</div>
			{/if}
		</div>
	</form>
{:else}
	<div class="hidden w-full min-w-0 grid-cols-2 gap-2 sufficient:col-start-2 sufficient:grid">
		<SelectMenu
			id="discogs-search-type"
			ariaLabel="Entity type"
			bind:value={Search.entityType}
			disabled={Search.isSearchBlocked}
			options={typeOptions}
		/>

		<button
			type="submit"
			form={SEARCH_FORM_ID}
			class="ui-button inline-flex w-full min-w-0 items-center justify-center"
			disabled={Search.isSubmitDisabled}
		>
			{Search.searching ? 'Searching…' : 'Search'}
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

</style>
