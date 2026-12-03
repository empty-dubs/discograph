import { dev } from '$app/environment';

import { API_BASE } from './constants';
import { rateLimit } from './stores/rate-limit.svelte';

import type {
	Artist,
	ArtistReleasesResponse,
	EntityType,
	Label,
	LabelReleasesResponse,
	Master,
	MasterVersionsResponse,
	PagedFetchParams,
	Release,
	SearchResponse,
} from './types';

class DiscogsClientError extends Error {
	constructor(
		message: string,
		public status: number
	) {
		super(message);
		this.name = 'DiscogsClientError';
	}
}

async function request<T>(
	path: string,
	params?: Record<string, string | number | undefined>
): Promise<T> {
	await rateLimit.acquireSlot();

	const normalizedPath = path.replace(/^\//, '');
	const url = dev
		? new URL(`${API_BASE}/${normalizedPath}`, window.location.origin)
		: new URL(`${API_BASE}/${normalizedPath}`);

	if (params) {
		for (const [key, value] of Object.entries(params)) {
			if (value !== undefined && value !== '') {
				url.searchParams.set(key, String(value));
			}
		}
	}

	const response = await fetch(url);

	if (!response.ok) {
		let message = `Request failed (${response.status})`;

		try {
			const body = await response.json();

			if (body && typeof body === 'object' && 'message' in body) {
				message = String((body as { message: string }).message);
			}
		} catch {
			// ignore parse errors
		}

		throw new DiscogsClientError(message, response.status);
	}

	return response.json() as Promise<T>;
}

export function search(query: string, type?: EntityType, page: number = 1) {
	return request<SearchResponse>('database/search', { q: query, type, page, per_page: 25 });
}

export function getArtist(id: number) {
	return request<Artist>(`artists/${id}`);
}

export function getArtistReleases(id: number, params: PagedFetchParams = {}) {
	return request<ArtistReleasesResponse>(`artists/${id}/releases`, {
		page: params.page ?? 1,
		per_page: params.per_page,
		sort: params.sort
	});
}

export function getLabel(id: number) {
	return request<Label>(`labels/${id}`);
}

export function getLabelReleases(id: number, params: PagedFetchParams = {}) {
	return request<LabelReleasesResponse>(`labels/${id}/releases`, {
		page: params.page ?? 1,
		per_page: params.per_page
	});
}

export function getRelease(id: number) {
	return request<Release>(`releases/${id}`);
}

export function getMaster(id: number) {
	return request<Master>(`masters/${id}`);
}

export function getMasterVersions(id: number, params: PagedFetchParams = {}) {
	return request<MasterVersionsResponse>(`masters/${id}/versions`, {
		page: params.page ?? 1,
		per_page: params.per_page,
		sort: params.sort
	});
}
