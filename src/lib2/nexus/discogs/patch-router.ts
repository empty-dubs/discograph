import {
	artistAliasPatch,
	artistMemberPatch,
	artistGroupPatch,
	artistBatchPatch,
	artistAliasBatchPatch,
	masterArtistPatch,
	masterArtistBatchPatch,
	releaseArtistPatch,
	releaseArtistBatchPatch,
	releaseCreditedArtistPatch,
	releaseCreditedArtistBatchPatch,
} from './patches/artists';
import {
	labelBatchPatch,
	labelParentLabelPatch,
	labelSublabelPatch,
	releaseCompanyPatch,
	releaseLabelPatch,
	releaseLabelBatchPatch,
	releaseCompanyBatchPatch,
} from './patches/labels';
import {
	artistReleaseBatchPatch,
	labelReleaseBatchPatch,
	masterMainReleasePatch,
	masterVersionBatchPatch,
	releaseMasterPatch,
} from './patches/releases';

import type { GraphPatch } from '../../graph/types';
import type {
	ArtistDocument,
	ArtistReleasesDocument,
	EntityDocument,
	EntityRepresentation,
	EntityType,
	LabelDocument,
	LabelReleasesDocument,
	MasterDocument,
	MasterVersionsDocument,
	NeighborGroup,
	PagedDocument,
	ReleaseDocument,
} from '../../plugins/discogs';

type AdHocPatchRouter = {
	patch: (representation: EntityRepresentation, entityId: string) => GraphPatch;
};

type BatchPatchRouter = {
	source: 'document' | 'releases';
	patch: (document: EntityDocument | PagedDocument, entityId?: string) => GraphPatch;
};

export const AD_HOC_PATCH_ROUTER: Partial<Record<EntityType, Partial<Record<NeighborGroup, AdHocPatchRouter>>>> = {
	artist: {
		aliases: {
			patch: (representation, entityId) => artistAliasPatch(representation, entityId!),
		},
		groups: {
			patch: (representation, entityId) => artistGroupPatch(representation, entityId!),
		},
		members: {
			patch: (representation, entityId) => artistMemberPatch(representation, entityId!),
		}
	},
	label: {
		parent_label: {
			patch: (representation, entityId) => labelParentLabelPatch(representation, entityId!),
		},
		sublabels: {
			patch: (representation, entityId) => labelSublabelPatch(representation, entityId!),
		}
	},
	master: {
		artists: {
			patch: (representation, entityId) => masterArtistPatch(representation, entityId!),
		},
		main_release: {
			patch: (representation, entityId) => masterMainReleasePatch(representation, entityId!),
		},
	},
	release: {
		artists: {
			patch: (representation, entityId) => releaseArtistPatch(representation, entityId!),
		},
		labels: {
			patch: (representation, entityId) => releaseLabelPatch(representation, entityId!),
		},
		companies: {
			patch: (representation, entityId) => releaseCompanyPatch(representation, entityId!),
		},
		credited_artists: {
			patch: (representation, entityId) => releaseCreditedArtistPatch(representation, entityId!),
		},
		linked_master: {
			patch: (representation, entityId) => releaseMasterPatch(representation, entityId!),
		},
	},
};

export const BATCH_PATCH_ROUTER: Partial<Record<NeighborGroup, Partial<Record<EntityType, BatchPatchRouter>>>> = {
	artists: {
		artist: {
			source: 'document',
			patch: (document) => artistBatchPatch(document as ArtistDocument),
		},
		release: {
			source: 'document',
			patch: (document) => releaseArtistBatchPatch(document as ReleaseDocument),
		},
		master: {
			source: 'document',
			patch: (document) => masterArtistBatchPatch(document as MasterDocument),
		}
	},
	aliases: {
		artist: {
			source: 'document',
			patch: (document) => artistAliasBatchPatch(document as ArtistDocument),
		}
	},
	labels: {
		label: {
			source: 'document',
			patch: (document) => labelBatchPatch(document as LabelDocument),
		},
		release: {
			source: 'document',
			patch: (document) => releaseLabelBatchPatch(document as ReleaseDocument),
		}
	},
	companies: {
		release: {
			source: 'document',
			patch: (document) => releaseCompanyBatchPatch(document as ReleaseDocument),
		}
	},
	credited_artists: {
		release: {
			source: 'document',
			patch: (document) => releaseCreditedArtistBatchPatch(document as ReleaseDocument),
		}
	},
	master_releases: {
		artist: {
			source: 'releases',
			patch: (document, entityId) => artistReleaseBatchPatch(entityId!, (document as ArtistReleasesDocument).releases, 'master')
		}
	},
	releases: {
		artist: {
			source: 'releases',
			patch: (document, entityId) => artistReleaseBatchPatch(entityId!, (document as ArtistReleasesDocument).releases, 'release')
		},
		label: {
			source: 'releases',
			patch: (document, entityId) => labelReleaseBatchPatch(entityId!, (document as LabelReleasesDocument).releases)
		},
		master: {
			source: 'releases',
			patch: (document, entityId) => masterVersionBatchPatch(entityId!, (document as MasterVersionsDocument).versions)
		}
	}
};
