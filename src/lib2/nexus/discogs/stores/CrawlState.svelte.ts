import type { EntityType, NeighborGroup } from '../../../plugins/discogs';

export type CrawlMode = 'artist-artist' | 'label-label';

class CrawlState {
	mode = $state<CrawlMode>('artist-artist');
	depth = $state(1);
	isRunning = $state(false);
	cancelRequested = $state(false);

	entityType: EntityType = $derived(this.mode === 'artist-artist' ? 'artist' : 'label');
	neighborGroups: NeighborGroup[] = $derived.by(() => {
		switch (this.mode) {
			case 'artist-artist':
				return ['artists', 'aliases'];
			case 'label-label':
				return ['labels'];
			default:
				return [];
		}
	});

	beginCrawl() {
		this.cancelRequested = false;
		this.isRunning = true;
	}

	cancelCrawl() {
		if (this.isRunning) this.cancelRequested = true;
	}

	finishCrawl() {
		this.isRunning = false;
		this.cancelRequested = false;
	}
}

export const crawlState = new CrawlState();
