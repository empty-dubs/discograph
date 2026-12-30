import { dev } from '$app/environment';

import type { EntityType, NeighborGroup, RelationshipType } from './types';

const DISCOGS_API_ORIGIN = 'https://api.discogs.com';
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

export const ARTIST_NEIGHBOR_GROUPS: NeighborGroup[] = ['artists', 'aliases', 'credited_artists'];
export const LABEL_NEIGHBOR_GROUPS: NeighborGroup[] = ['labels', 'companies'];
export const MASTER_RELEASE_NEIGHBOR_GROUPS: NeighborGroup[] = ['master_releases', 'releases', 'main_release', 'linked_master'];
export const RELEASES_TAB_NEIGHBOR_GROUPS: NeighborGroup[] = ['master_releases', 'releases'];

export const ARTIST_GROUPS: EntityType[] = ['artist'];
export const MASTER_RELEASE_GROUPS: EntityType[] = ['master', 'release'];
export const LABEL_GROUPS: EntityType[] = ['label'];

export const CRAWLABLE_ENTITY_TYPES: ReadonlySet<EntityType> = new Set(['artist', 'label']);
export const CRAWLABLE_ENTITY_NEIGHBOR_GROUPS: Partial<Record<EntityType, NeighborGroup[]>> = {
	artist: ['aliases', 'groups', 'members'],
	label: ['parent_label', 'sublabels']
};

export const ENTITY_NEIGHBOR_TYPES: Record<EntityType, NeighborGroup[]> = {
	artist: ['artists', 'aliases', 'master_releases', 'releases'],
	label: ['labels', 'releases'],
	release: ['artists', 'labels', 'companies', 'credited_artists', 'linked_master'],
	master: ['artists', 'credited_artists', 'releases', 'main_release']
};

export const ENTITY_RELATIONSHIP_TYPES: Partial<Record<EntityType, RelationshipType[]>> = {
	artist: ['member_of', 'alias_of', 'credited_on'],
	release: ['released', 'on_label', 'version_of'],
	label: ['sublabel_of', 'company_on'],
};

export const NEIGHBOR_GROUP_LABELS: Partial<Record<NeighborGroup, string>> = {
	artists: 'Load related artists',
	aliases: 'Load artist aliases',
	companies: 'Load related companies',
	credited_artists: 'Load credited artists',
	labels: 'Load related labels',
	linked_master: 'Load linked master',
	main_release: 'Load main release',
	master_releases: 'Load master releases',
	releases: 'Load releases',
};
