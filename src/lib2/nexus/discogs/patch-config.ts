import {
	artistAliasBatchPatch,
	artistBatchPatch,
	masterArtistBatchPatch,
	releaseArtistBatchPatch,
	releaseCreditedArtistBatchPatch,
} from './patches/artists';
import {
	labelBatchPatch,
	releaseLabelBatchPatch,
	releaseCompanyBatchPatch,
} from './patches/labels';
import {
	artistReleaseBatchPatch,
	labelReleaseBatchPatch,
	masterVersionBatchPatch,
	masterMainReleasePatch,
	releaseMasterPatch,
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

export type PatchConfig = {
	source: 'document' | 'releases' | 'custom';
	patch: (payload: EntityDocument | PagedDocument, entityId?: string) => GraphPatch;
};

export const PATCH_CONFIG: Partial<Record<NeighborGroup, Partial<Record<EntityType, PatchConfig>>>> = {
	artists: {
		artist: {
			source: 'document',
			patch: (payload) => artistBatchPatch(payload as Artist),
		},
		release: {
			source: 'document',
			patch: (payload) => releaseArtistBatchPatch(payload as Release),
		},
		master: {
			source: 'document',
			patch: (payload) => masterArtistBatchPatch(payload as Master),
		}
	},
	aliases: {
		artist: {
			source: 'document',
			patch: (payload) => artistAliasBatchPatch(payload as Artist),
		}
	},
	labels: {
		label: {
			source: 'document',
			patch: (payload) => labelBatchPatch(payload as Label),
		},
		release: {
			source: 'document',
			patch: (payload) => releaseLabelBatchPatch(payload as Release),
		}
	},
	companies: {
		release: {
			source: 'document',
			patch: (payload) => releaseCompanyBatchPatch(payload as Release),
		}
	},
	credited_artists: {
		release: {
			source: 'document',
			patch: (payload) => releaseCreditedArtistBatchPatch(payload as Release),
		}
	},
	releases: {
		artist: {
			source: 'releases',
			patch: (payload, entityId) => artistReleaseBatchPatch(entityId!, (payload as ArtistReleasesResponse).releases, 'release')
		},
		label: {
			source: 'releases',
			patch: (payload, entityId) => labelReleaseBatchPatch(entityId!, (payload as LabelReleasesResponse).releases)
		},
		master: {
			source: 'releases',
			patch: (payload, entityId) => masterVersionBatchPatch(entityId!, (payload as MasterVersionsResponse).versions)
		}
	},
	master_releases: {
		artist: {
			source: 'releases',
			patch: (payload, entityId) => artistReleaseBatchPatch(entityId!, (payload as ArtistReleasesResponse).releases, 'master')
		}
	},
	main_release: {
		master: {
			source: 'custom',
			patch: (payload, entityId) => masterMainReleasePatch(payload as Release, entityId!)
		}
	},
	linked_master: {
		release: {
			source: 'custom',
			patch: (payload, entityId) => releaseMasterPatch(payload as Master, entityId!)
		}
	}
};
