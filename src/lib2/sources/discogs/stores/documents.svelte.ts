import { SvelteMap } from 'svelte/reactivity';

import type { EntityDocument, FetchStatus } from '../types';

type EntityDocumentState = {
	status: FetchStatus;
	document?: EntityDocument;
};

class DocumentStore {
	documents = $state<SvelteMap<string, EntityDocumentState>>(new SvelteMap());

	getStatus(id: string): FetchStatus {
		return this.documents.get(id)?.status ?? 'idle';
	}

	get(id: string): EntityDocument | undefined {
		const entry = this.documents.get(id);

		if (entry?.status !== 'fetched') return;

		return entry.document;
	}

	has(id: string): boolean {
		const entry = this.documents.get(id);

		return entry?.status === 'fetched' && entry.document !== undefined;
	}

	setLoading(id: string) {
		this.documents.set(id, { status: 'loading' });
	}

	setFetched(id: string, document: EntityDocument) {
		this.documents.set(id, { status: 'fetched', document });
	}

	setFailed(id: string) {
		this.documents.set(id, { status: 'failed' });
	}

	delete(ids: Iterable<string>) {
		for (const id of ids) this.documents.delete(id);
	}

	clear() {
		this.documents = new SvelteMap();
	}
}

export default new DocumentStore();
