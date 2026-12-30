import {
	API_BASE,
	DISCOGS_API_SEGMENTS,
	DISCOGS_WEB_ORIGIN,
	DISCOGS_WEB_SEGMENTS,
	YOUTUBE_SEARCH_BASE
} from './constants';

import type { EntityType } from './types';

export function stripDiscogsDisambiguation(name: string): string {
	return name.replace(/\s*\(\d+\)$/, '').trim();
}

export function getEntityId(type: string, externalId: number | string): string {
	return `discogs:${type}:${externalId}`;
}

export function getRelationshipId(source: string, type: string, target: string): string {
	return `${source}|${type}|${target}`;
}

export function getDiscogsApiUrl(type: EntityType, externalId: number): string  {
	return `${API_BASE}/${DISCOGS_API_SEGMENTS[type]}/${externalId}`;
}

export function getDiscogsWebsiteUrl(type: EntityType, externalId: number): string {
	return `${DISCOGS_WEB_ORIGIN}/${DISCOGS_WEB_SEGMENTS[type]}/${externalId}`;
}

export function getYouTubeSearchUrl(query: string, entityType: EntityType): string {
	if (query.length === 0) return '';

	const parts: string[] = [query];

	if (entityType === 'artist') {
		parts.push('music');
	} else if (entityType === 'label') {
		parts.push('record label');
	}

	return `${YOUTUBE_SEARCH_BASE}?search_query=${encodeURIComponent(parts.filter(Boolean).join(' '))}`;
}
