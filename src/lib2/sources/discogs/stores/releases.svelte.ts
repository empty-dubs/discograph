import { SvelteMap } from 'svelte/reactivity';

import { dedupeById } from '../transformations';

import type { EntityType, NeighborGroup, PagedDocument, PagedRelease } from '../types';

class ReleasesStore {
	releases = $state<SvelteMap<string, SvelteMap<NeighborGroup, Array<PagedRelease>>>>(new SvelteMap());

	private getReleases(
		document: PagedDocument,
		neighborGroup: NeighborGroup,
		parentType: EntityType
	): PagedRelease[] {
		if ('versions' in document) {
			if (parentType !== 'master') {
				throw new Error('Invalid parent type for master versions');
			}
			if (neighborGroup !== 'releases') {
				throw new Error('Invalid neighbor group for master versions');
			}

			return document.versions;
		}

		if (!('releases' in document)) {
			throw new Error('Invalid document type');
		}

		if (parentType === 'label') {
			return neighborGroup === 'releases' ? document.releases : [];
		}

		if (parentType === 'artist') {
			const kind = neighborGroup === 'master_releases' ? 'master' : 'release';

			return document.releases.filter((release) => 'type' in release && release.type === kind);
		}

		throw new Error(`Invalid parent type for paged releases: ${parentType}`);
	}

	get(id: string, neighborGroup: NeighborGroup) {
		return this.releases.get(id)?.get(neighborGroup) ?? [];
	}

	set(id: string, document: PagedDocument, neighborGroup: NeighborGroup, parentType: EntityType) {
		const existing = this.releases.get(id) ?? new SvelteMap();

		const existingReleases = existing.get(neighborGroup) ?? [];

		const newReleases = this.getReleases(document, neighborGroup, parentType);

		existing.set(neighborGroup, dedupeById([...existingReleases, ...newReleases]));

		this.releases.set(id, existing);
	}

	delete(ids: Set<string>) {
		if (ids.size === 0) return;

		for (const id of ids) this.releases.delete(id);
	}

	clear() {
		this.releases = new SvelteMap();
	}
}

export default new ReleasesStore();
