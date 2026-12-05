import { dev } from '$app/environment';

import type { EntityType, NeighborGroup } from './types';

export const DISCOGS_API_ORIGIN = 'https://api.discogs.com';
export const DISCOGS_WEB_ORIGIN = 'https://www.discogs.com';
export const YOUTUBE_SEARCH_BASE = 'https://www.youtube.com/results';

export const API_BASE = dev ? '/api/discogs' : DISCOGS_API_ORIGIN;

export const DISCOGS_API_SEGMENTS: Record<EntityType, string> = {
	artist: 'artists',
	label: 'labels',
	release: 'releases',
	master: 'masters'
};

export const DISCOGS_WEB_SEGMENTS: Record<EntityType, string> = {
	artist: 'artist',
	label: 'label',
	release: 'release',
	master: 'master'
};

export const BLOCKED_DISCOGS_IDS: Record<EntityType, ReadonlySet<number>> = {
	artist: new Set([0, 194, 355]),
	label: new Set([0, 1818]),
	release: new Set([0]),
	master: new Set([0])
};

export const ENTITY_NEIGHBOR_TYPES: Record<EntityType, NeighborGroup[]> = {
	artist: ['artists', 'aliases', 'releases', 'master_releases'],
	label: ['labels', 'releases'],
	release: ['artists', 'labels', 'companies', 'credited_artists', 'linked_master'],
	master: ['artists', 'releases', 'main_release']
};

export const RELATED_ENTITY_TYPE_MAP: Record<NeighborGroup, EntityType> = {
	artists: 'artist',
	aliases: 'artist',
	members: 'artist',
	groups: 'artist',
	credited_artists: 'artist',
	labels: 'label',
	parent_label: 'label',
	sublabels: 'label',
	companies: 'label',
	master_releases: 'master',
	linked_master: 'master',
	releases: 'release',
	main_release: 'release',
};

export const NEIGHBOR_GROUP_LABELS: Partial<Record<NeighborGroup, string>> = {
	artists: 'Load related artists',
	aliases: 'Load artist aliases',
	labels: 'Load related labels',
	releases: 'Load releases',
	master_releases: 'Load master releases',
	main_release: 'Load main release',
	linked_master: 'Load linked master',
	companies: 'Load related companies',
	credited_artists: 'Load credited artists'
};

export const ARTIST_NEIGHBOR_GROUPS: NeighborGroup[] = ['artists', 'aliases', 'credited_artists'];
export const LABEL_NEIGHBOR_GROUPS: NeighborGroup[] = ['labels', 'companies'];
export const MASTER_RELEASE_NEIGHBOR_GROUPS: NeighborGroup[] = ['master_releases', 'releases', 'main_release', 'linked_master'];
export const RELEASES_TAB_NEIGHBOR_GROUPS: NeighborGroup[] = ['master_releases', 'releases'];

export const ARTIST_GROUPS: EntityType[] = ['artist'];
export const MASTER_RELEASE_GROUPS: EntityType[] = ['master', 'release'];
export const LABEL_GROUPS: EntityType[] = ['label'];

export const CRAWLABLE_ENTITY_TYPES: ReadonlySet<EntityType> = new Set(['artist', 'label']);
export const CRAWLABLE_ENTITY_NEIGHBOR_GROUPS: Partial<Record<EntityType, NeighborGroup[]>> = {
	artist: ['artists', 'aliases'],
	label: ['labels']
};
