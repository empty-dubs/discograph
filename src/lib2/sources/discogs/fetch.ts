import {
	getArtist,
	getArtistReleases,
	getLabel,
	getLabelReleases,
	getMaster,
	getMasterVersions,
	getRelease
} from './client';

import {
	documentStore,
	fetchError,
	fetchSettings,
	fetchStatus,
	pagedDocumentStore,
	releasesStore
} from './session';

import type {
	EntityDocument,
	EntityType,
	IEntityRepresentation,
	NeighborGroup,
	PagedDocument,
	PagedFetchParams,
} from './types';

type DocumentFetchMethod = (id: number) => Promise<EntityDocument>;
type PagedDocumentFetchMethod = (id: number, params: PagedFetchParams) => Promise<PagedDocument>;
type PagedDocumentFetchParams = (page: number) => PagedFetchParams;

const DOCUMENT_FETCH_METHOD: Record<EntityType, DocumentFetchMethod> = {
	artist: (id) => getArtist(id),
	label: (id) => getLabel(id),
	master: (id) => getMaster(id),
	release: (id) => getRelease(id)
};

const PAGED_DOCUMENT_FETCH_METHOD: Partial<Record<EntityType, PagedDocumentFetchMethod>> = {
	artist: (id, params) => getArtistReleases(id, params),
	label: (id, params) => getLabelReleases(id, params),
	master: (id, params) => getMasterVersions(id, params)
}

const DOCUMENT_FETCH_ERROR_MESSAGE: Record<EntityType, string> = {
	artist: 'Failed to load artist details',
	label: 'Failed to load label details',
	master: 'Failed to load master details',
	release: 'Failed to load release details'
};

const PAGED_DOCUMENT_FETCH_ERROR_MESSAGE: Partial<Record<EntityType, string>> = {
	artist: 'Failed to load artist releases',
	label: 'Failed to load label releases',
	master: 'Failed to load master versions'
};

const PAGED_DOCUMENT_FETCH_PARAMS: Partial<Record<EntityType, PagedDocumentFetchParams>> = {
	artist: (page) => ({
		page,
		per_page: fetchSettings.fetchCount,
		sort: fetchSettings.fetchOrder
	}),
	label: (page) => ({
		page,
		per_page: fetchSettings.fetchCount
	}),
	master: (page) => ({
		page,
		per_page: fetchSettings.fetchCount,
		sort: fetchSettings.fetchOrder === 'year' ? 'released' : 'title'
	}),
};

export async function fetchEntityDocument(entityId: string, representation: IEntityRepresentation) {

	const status = fetchStatus.get(entityId);

	if (status === 'loading' || status === 'loaded') return;

	fetchStatus.set(entityId, 'loading');

	try {
		const fetch = DOCUMENT_FETCH_METHOD[representation.type];
		
		const payload = await fetch(representation.externalId);

		if (!payload) return;

		documentStore.set(entityId, payload);
		fetchStatus.set(entityId, 'loaded');
	} catch {
		const errorMessage = DOCUMENT_FETCH_ERROR_MESSAGE[representation.type] ?? 'Failed to load document';

		fetchStatus.set(entityId, 'failed');
		fetchError.set(errorMessage);

		console.error(errorMessage);

		return;
	}
}

export async function fetchPagedDocument(
	entityId: string,
	representation: IEntityRepresentation,
	neighborGroup: NeighborGroup
): Promise<PagedDocument | undefined> {
	const fetch = PAGED_DOCUMENT_FETCH_METHOD[representation.type];
	const params = PAGED_DOCUMENT_FETCH_PARAMS[representation.type];

	if (!fetch || !params || representation.isBlocked) return;

	let page: number;

	const pagedDocument = pagedDocumentStore.get(entityId, neighborGroup);

	if (!pagedDocument) {
		page = 1;
	} else {
		if (pagedDocument.pagination.page >= pagedDocument.pagination.pages) return;

		page = pagedDocument.pagination.page + 1;
	}

	try {
		const payload = await fetch(representation.externalId, params(page));

		if (!payload) return;

		pagedDocumentStore.set(entityId, payload, neighborGroup);
		releasesStore.set(entityId, payload, neighborGroup, representation.type);

		return payload;
	} catch (err) {
		const errorMessage = PAGED_DOCUMENT_FETCH_ERROR_MESSAGE[representation.type] ?? 'Failed to load releases';

		fetchError.set(err instanceof Error ? err.message : errorMessage);

		return;
	}
}
