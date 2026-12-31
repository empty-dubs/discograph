import { SvelteMap } from 'svelte/reactivity';

import type { EntityDocument } from '../types';

class DocumentStore {
	documents = $state<SvelteMap<string, EntityDocument>>(new SvelteMap());

	get(id: string) {
		return this.documents.get(id);
	}

	has(id: string) {
		return this.documents.has(id);
	}

	set(id: string, document: EntityDocument) {
		this.documents.set(id, document);
	}

	delete(ids: Set<string>) {
		if (ids.size === 0) return;

		for (const id of ids) this.documents.delete(id);
	}

	clear() {
		this.documents = new SvelteMap();
	}
}

export default new DocumentStore();
