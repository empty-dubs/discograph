import { search } from '../sources/discogs/client';
import {
	getRelationshipId,
	getEntityId,
	getDiscogsApiUrl,
	getDiscogsWebsiteUrl,
	getYouTubeSearchUrl,
} from '../sources/discogs/compositions';
import {
	ARTIST_GROUPS,
	ARTIST_NEIGHBOR_GROUPS,
	CRAWLABLE_ENTITY_TYPES,
	CRAWLABLE_ENTITY_NEIGHBOR_GROUPS,
	ENTITY_NEIGHBOR_TYPES,
	LABEL_GROUPS,
	LABEL_NEIGHBOR_GROUPS,
	NEIGHBOR_GROUP_LABELS,
	MASTER_RELEASE_GROUPS,
	MASTER_RELEASE_NEIGHBOR_GROUPS,
	RELATED_ENTITY_TYPE_MAP,
	RELEASES_TAB_NEIGHBOR_GROUPS,
} from '../sources/discogs/constants';
import {
	fetchPagedDocument,
	isBlocked
} from '../sources/discogs/fetch';
import { presentation } from '../sources/discogs/presentation';
import {
	getEntityDisplayName,
	getEntityDocument,
	getEntityInformation,
	getLinkedMasterDocument,
	getMainReleaseDocument,
	normalizeProfileText
} from '../sources/discogs/queries/entity';
import {
	getRelatedEntities,
	getRelatedEntityGroups,
} from '../sources/discogs/queries/related-entities';
import { getReleases, getTotalReleasesCount, hasReleaseData, isReleaseParentType } from '../sources/discogs/queries/releases';
import { clear } from '../sources/discogs/session';

import { documentStore } from '../sources/discogs/stores/documents.svelte';
import { fetchError } from '../sources/discogs/stores/fetch-error.svelte';
import { fetchSettings } from '../sources/discogs/stores/fetch-settings.svelte';
import { fetchStatus } from '../sources/discogs/stores/fetch-statuses.svelte';
import { pagedDocumentStore } from '../sources/discogs/stores/paged-documents.svelte';
import { profileState } from '../sources/discogs/stores/profile-state.svelte';
import { rateLimit } from '../sources/discogs/stores/rate-limit.svelte';
import { releasesStore } from '../sources/discogs/stores/releases.svelte';

export type {
	Artist,
	ArtistDocument,
	ArtistRelease,
	ArtistReleasesDocument,
	EntityDocument,
	EntityInformation,
	EntityRepresentation,
	EntityType,
	Label,
	LabelDocument,
	LabelReleasesDocument,
	MasterDocument,
	MasterVersionsDocument,
	NeighborGroup,
	PagedDocument,
	RelationshipType,
	Release,
	ReleaseDocument,
	ReleaseArtist,
	ReleaseCompany,
	SearchResult,
	Track
} from '../sources/discogs/types';

export const plugin = {
	id: 'discogs',
	stores: {
		documentStore,
		fetchError,
		fetchSettings,
		fetchStatus,
		pagedDocumentStore,
		profileState,
		rateLimit,
		releasesStore,
	},
	client: {
		search
	},
	presentation,
	compositions: {
		getDiscogsApiUrl,
		getDiscogsWebsiteUrl,
		getEntityId,
		getRelationshipId,
		getYouTubeSearchUrl,
	},
	constants: {
		artistGroups: ARTIST_GROUPS,
		artistNeighborGroups: ARTIST_NEIGHBOR_GROUPS,
		crawlableEntityTypes: CRAWLABLE_ENTITY_TYPES,
		crawlableEntityNeighborGroups: CRAWLABLE_ENTITY_NEIGHBOR_GROUPS,
		labelGroups: LABEL_GROUPS,
		labelNeighborGroups: LABEL_NEIGHBOR_GROUPS,
		neighborGroupLabels: NEIGHBOR_GROUP_LABELS,
		masterReleaseGroups: MASTER_RELEASE_GROUPS,
		masterReleaseNeighborGroups: MASTER_RELEASE_NEIGHBOR_GROUPS,
		neighborTypes: ENTITY_NEIGHBOR_TYPES,
		relatedEntityTypeMap: RELATED_ENTITY_TYPE_MAP,
		releasesTabNeighborGroups: RELEASES_TAB_NEIGHBOR_GROUPS,
	},
	fetch: {
		fetchPagedDocument,
		isBlocked
	},
	queries: {
		getEntityDisplayName,
		getEntityDocument,
		getEntityInformation,
		getMainReleaseDocument,
		getLinkedMasterDocument,
		getRelatedEntities,
		getRelatedEntityGroups,
		getReleases,
		getTotalReleasesCount,
		hasReleaseData,
		isReleaseParentType,
		normalizeProfileText
	},
	session: {
		clear
	}
};
