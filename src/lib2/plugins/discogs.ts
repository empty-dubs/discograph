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
	ENTITY_RELATIONSHIP_TYPES,
	LABEL_GROUPS,
	LABEL_NEIGHBOR_GROUPS,
	NEIGHBOR_GROUP_LABELS,
	MASTER_RELEASE_GROUPS,
	MASTER_RELEASE_NEIGHBOR_GROUPS,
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
	normalizeProfileText
} from '../sources/discogs/queries/entity';
import {
	getRelatedEntities,
	getRelatedEntityGroups,
} from '../sources/discogs/queries/related-entities';
import { getMasterMainReleaseRepresentation, getReleaseMasterRepresentation } from '../sources/discogs/queries/representation';
import { getReleases, getTotalReleasesCount, hasReleaseData, isReleaseParentType } from '../sources/discogs/queries/releases';
import { clear } from '../sources/discogs/session';

import {
	documentStore,
	fetchError,
	fetchSettings,
	fetchStatus,
	pagedDocumentStore,
	profileState,
	rateLimit,
	releasesStore
} from '../sources/discogs/session';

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
		relationshipTypes: ENTITY_RELATIONSHIP_TYPES,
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
		getMasterMainReleaseRepresentation,
		getRelatedEntities,
		getRelatedEntityGroups,
		getReleaseMasterRepresentation,
		getReleases,
		getTotalReleasesCount,
		hasReleaseData,
		isReleaseParentType,
		normalizeProfileText
	},
	session: {
		clear,
		documentStore,
		fetchError,
		fetchSettings,
		fetchStatus,
		pagedDocumentStore,
		profileState,
		rateLimit,
		releasesStore,
	}
};
