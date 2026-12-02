import { SvelteMap } from 'svelte/reactivity';

import { dedupeById } from '../transformations';

import type { EntityType, NeighborGroup, PagedDocument, PagedRelease } from '../types';

function getReleases(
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

class ReleasesStore {
	releases = $state<SvelteMap<string, SvelteMap<NeighborGroup, Array<PagedRelease>>>>(new SvelteMap());

	get(id: string, neighborGroup: NeighborGroup) {
		return this.releases.get(id)?.get(neighborGroup) ?? [];
	}

	set(id: string, document: PagedDocument, neighborGroup: NeighborGroup, parentType: EntityType) {
		const existing = new SvelteMap(this.releases);

		const releaseGroups = existing.get(id) ?? new SvelteMap();

		const existingReleases = releaseGroups.get(neighborGroup) ?? [];

		const newReleases = getReleases(document, neighborGroup, parentType);

		const releases = dedupeById([...existingReleases, ...newReleases]);

		releaseGroups.set(neighborGroup, releases);

		existing.set(id, releaseGroups);

		this.releases = existing;
	}

	delete(ids: Set<string>) {
		if (ids.size === 0) return;

		const nextReleases = new SvelteMap(this.releases);

		for (const id of ids) nextReleases.delete(id);

		this.releases = nextReleases;
	}

	clear() {
		this.releases = new SvelteMap();
	}
}

export const releasesStore = new ReleasesStore();
