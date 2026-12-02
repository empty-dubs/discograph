import { SvelteMap } from 'svelte/reactivity';

import type { NeighborGroup, PagedDocument } from '../types';

class PagedDocumentStore {
	pagedDocuments = $state<SvelteMap<string, SvelteMap<NeighborGroup, PagedDocument>>>(new SvelteMap());

	get(id: string, neighborGroup: NeighborGroup) {
		return this.pagedDocuments.get(id)?.get(neighborGroup);
	}

	has(id: string, neighborGroup: NeighborGroup) {
		return this.pagedDocuments.get(id)?.has(neighborGroup) ?? false;
	}

	set(id: string, document: PagedDocument, neighborGroup: NeighborGroup) {
		const existing = new SvelteMap(this.pagedDocuments);

		const existingDocumentGroups = existing.get(id) ?? new SvelteMap();

		existingDocumentGroups.set(neighborGroup, document);

		existing.set(id, existingDocumentGroups);

		this.pagedDocuments = existing;
	}

	delete(ids: Set<string>) {
		if (ids.size === 0) return;

		const nextPaged = new SvelteMap(this.pagedDocuments);

		for (const id of ids) nextPaged.delete(id);

		this.pagedDocuments = nextPaged;
	}

	clear() {
		this.pagedDocuments = new SvelteMap();
	}
}

export const pagedDocumentStore = new PagedDocumentStore();
