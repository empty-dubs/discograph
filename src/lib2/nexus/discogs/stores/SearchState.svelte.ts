import { graph } from '../../../graph/graph';
import { seedFromSearchResult } from '../loader';
import { plugin as source } from '../../../plugins/discogs';

import Crawler from './CrawlState.svelte';
import SelectedNode from './SelectedNodeState.svelte';

import type { EntityType, IEntityRepresentation } from '../../../plugins/discogs';

type SearchInfoLine = {
	id: string;
	text: string;
	tone: 'danger' | 'muted' | 'warning';
	wrap?: boolean;
};

class SearchState {
	query = $state('');
	entityType = $state<EntityType | ''>('');
	results = $state<IEntityRepresentation[]>([]);
	searchError = $state<string | null>(null);
	searching = $state(false);
	showEmptyResultsMessage = $state(false);

	isSearchBlocked = $derived(
		this.searching
		|| source.session.rateLimit.isRateLimited
		|| Crawler.isRunning
		|| SelectedNode.isLoading
	);

	isSubmitDisabled = $derived(this.isSearchBlocked || !this.query.trim());

	globalError = $derived(source.session.fetchError.message);

	iconToneClass = $derived(
		this.searchError || this.globalError
			? 'text-danger'
			: source.session.rateLimit.isRateLimited || Crawler.isRunning || this.showEmptyResultsMessage
				? 'text-warning'
				: 'text-muted'
	);

	searchInfo = $derived.by((): SearchInfoLine[] => {
		const lines: SearchInfoLine[] = [];

		if (Crawler.isRunning) {
			lines.push({
				id: 'crawl-running',
				text: 'Crawl in progress…',
				tone: 'warning',
				wrap: true
			});
		}

		if (!graph.data.isEmpty || this.results.length > 0) {
			lines.push({
				id: 'rate-limit',
				text: source.session.rateLimit.text,
				tone: source.session.rateLimit.isRateLimited ? 'warning' : 'muted'
			});
		}

		if (source.session.rateLimit.isRateLimited) {
			lines.push({
				id: 'rate-limit-hint',
				text: 'You may be making too many requests. Wait about a minute to resume exploration.',
				tone: 'warning',
				wrap: true
			});
		}

		if (this.globalError) {
			lines.push({ id: 'fetch-error', text: this.globalError, tone: 'danger' });
		}

		if (this.searchError) {
			lines.push({ id: 'search-error', text: this.searchError, tone: 'danger' });
		}

		if (this.showEmptyResultsMessage) {
			lines.push({ id: 'empty-message', text: 'No results found', tone: 'warning' });
		}

		return lines;
	});

	async submit(event: SubmitEvent) {
		event.preventDefault();

		const trimmed = this.query.trim();

		if (!trimmed || this.isSearchBlocked) return;

		this.searching = true;
		this.searchError = null;

		try {
			const response = await source.client.search(trimmed, this.entityType || undefined);

			this.results = response.results.map(result => source.queries.getSearchResultRepresentation(result));
			this.showEmptyResultsMessage =
				this.results.length === 0 && !this.globalError && !this.searchError;
		} catch (err) {
			this.results = [];
			this.searchError = err instanceof Error ? err.message : 'Search failed';
		} finally {
			this.searching = false;
		}
	}

	select(result: IEntityRepresentation) {
		if (result.isBlocked) return;

		seedFromSearchResult(result);
		this.results = [];
		this.searchError = null;
	}

	clearResults() {
		this.results = [];
		this.showEmptyResultsMessage = false;
	}

	clear() {
		this.clearResults();
		this.query = '';
		this.results = [];
	}
}

export default new SearchState();
