import {
	buildAliasesFromArtist,
	buildArtistsFromMaster,
	buildArtistsFromRelease,
	buildCreditedArtistsFromRelease,
	buildFromArtist
} from './patches/artists';
import {
	buildCompaniesFromRelease,
	buildFromLabel,
	buildLabelsFromRelease
} from './patches/labels';
import {
	buildFromArtistReleases,
	buildFromLabelReleases,
	buildFromMasterVersions,
	buildMainReleaseFromMaster,
	buildMasterFromRelease
} from './patches/releases';

import type { GraphPatch } from '../../graph/types';
import type {
	Artist,
	ArtistReleasesResponse,
	EntityDocument,
	EntityType,
	Label,
	LabelReleasesResponse,
	Master,
	MasterVersionsResponse,
	NeighborGroup,
	PagedDocument,
	Release
} from '../../plugins/discogs';

export type LoadAction = {
	source: 'document' | 'releases' | 'custom';
	patch: (payload: EntityDocument | PagedDocument, entityId?: string) => GraphPatch;
};

export const LOAD_ACTION_CONFIG: Partial<Record<NeighborGroup, Partial<Record<EntityType, LoadAction>>>> = {
	artists: {
		artist: {
			source: 'document',
			patch: (payload) => buildFromArtist(payload as Artist),
		},
		release: {
			source: 'document',
			patch: (payload) => buildArtistsFromRelease(payload as Release),
		},
		master: {
			source: 'document',
			patch: (payload) => buildArtistsFromMaster(payload as Master),
		}
	},
	aliases: {
		artist: {
			source: 'document',
			patch: (payload) => buildAliasesFromArtist(payload as Artist),
		}
	},
	labels: {
		label: {
			source: 'document',
			patch: (payload) => buildFromLabel(payload as Label),
		},
		release: {
			source: 'document',
			patch: (payload) => buildLabelsFromRelease(payload as Release),
		}
	},
	companies: {
		release: {
			source: 'document',
			patch: (payload) => buildCompaniesFromRelease(payload as Release),
		}
	},
	credited_artists: {
		release: {
			source: 'document',
			patch: (payload) => buildCreditedArtistsFromRelease(payload as Release),
		}
	},
	releases: {
		artist: {
			source: 'releases',
			patch: (payload, entityId) => buildFromArtistReleases(entityId!, (payload as ArtistReleasesResponse).releases, 'release')
		},
		label: {
			source: 'releases',
			patch: (payload, entityId) => buildFromLabelReleases(entityId!, (payload as LabelReleasesResponse).releases)
		},
		master: {
			source: 'releases',
			patch: (payload, entityId) => buildFromMasterVersions(entityId!, (payload as MasterVersionsResponse).versions)
		}
	},
	master_releases: {
		artist: {
			source: 'releases',
			patch: (payload, entityId) => buildFromArtistReleases(entityId!, (payload as ArtistReleasesResponse).releases, 'master')
		}
	},
	main_release: {
		master: {
			source: 'custom',
			patch: (payload, entityId) => buildMainReleaseFromMaster(payload as Release, entityId!)
		}
	},
	linked_master: {
		release: {
			source: 'custom',
			patch: (payload, entityId) => buildMasterFromRelease(payload as Master, entityId!)
		}
	}
};
