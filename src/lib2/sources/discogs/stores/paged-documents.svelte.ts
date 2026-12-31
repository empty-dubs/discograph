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
		const existing = this.pagedDocuments.get(id) ?? new SvelteMap();

		existing.set(neighborGroup, document);

		this.pagedDocuments.set(id, existing);
	}

	delete(ids: Set<string>) {
		if (ids.size === 0) return;

		for (const id of ids) this.pagedDocuments.delete(id);
	}

	clear() {
		this.pagedDocuments = new SvelteMap();
	}
}

export default new PagedDocumentStore();
