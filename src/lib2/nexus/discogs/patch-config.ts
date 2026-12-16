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
	ArtistDocument,
	ArtistReleasesDocument,
	EntityDocument,
	EntityType,
	LabelDocument,
	LabelReleasesDocument,
	MasterDocument,
	MasterVersionsDocument,
	NeighborGroup,
	PagedDocument,
	ReleaseDocument
} from '../../plugins/discogs';

export type PatchConfig = {
	source: 'document' | 'releases' | 'custom';
	patch: (payload: EntityDocument | PagedDocument, entityId?: string) => GraphPatch;
};

export const PATCH_CONFIG: Partial<Record<NeighborGroup, Partial<Record<EntityType, PatchConfig>>>> = {
	artists: {
		artist: {
			source: 'document',
			patch: (payload) => artistBatchPatch(payload as ArtistDocument),
		},
		release: {
			source: 'document',
			patch: (payload) => releaseArtistBatchPatch(payload as ReleaseDocument),
		},
		master: {
			source: 'document',
			patch: (payload) => masterArtistBatchPatch(payload as MasterDocument),
		}
	},
	aliases: {
		artist: {
			source: 'document',
			patch: (payload) => artistAliasBatchPatch(payload as ArtistDocument),
		}
	},
	labels: {
		label: {
			source: 'document',
			patch: (payload) => labelBatchPatch(payload as LabelDocument),
		},
		release: {
			source: 'document',
			patch: (payload) => releaseLabelBatchPatch(payload as ReleaseDocument),
		}
	},
	companies: {
		release: {
			source: 'document',
			patch: (payload) => releaseCompanyBatchPatch(payload as ReleaseDocument),
		}
	},
	credited_artists: {
		release: {
			source: 'document',
			patch: (payload) => releaseCreditedArtistBatchPatch(payload as ReleaseDocument),
		}
	},
	releases: {
		artist: {
			source: 'releases',
			patch: (payload, entityId) => artistReleaseBatchPatch(entityId!, (payload as ArtistReleasesDocument).releases, 'release')
		},
		label: {
			source: 'releases',
			patch: (payload, entityId) => labelReleaseBatchPatch(entityId!, (payload as LabelReleasesDocument).releases)
		},
		master: {
			source: 'releases',
			patch: (payload, entityId) => masterVersionBatchPatch(entityId!, (payload as MasterVersionsDocument).versions)
		}
	},
	master_releases: {
		artist: {
			source: 'releases',
			patch: (payload, entityId) => artistReleaseBatchPatch(entityId!, (payload as ArtistReleasesDocument).releases, 'master')
		}
	},
	main_release: {
		master: {
			source: 'custom',
			patch: (payload, entityId) => masterMainReleasePatch(payload as ReleaseDocument, entityId!)
		}
	},
	linked_master: {
		release: {
			source: 'custom',
			patch: (payload, entityId) => releaseMasterPatch(payload as MasterDocument, entityId!)
		}
	}
};
