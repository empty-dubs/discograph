import {
	artistAliasPatch,
	artistMemberPatch,
	artistGroupPatch,
	artistBatchPatch,
	artistAliasBatchPatch,
	masterArtistPatch,
	masterArtistBatchPatch,
	masterCreditedArtistBatchPatch,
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
	IEntityRepresentation,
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
	patch: (representation: IEntityRepresentation, entityId: string) => GraphPatch;
};

type BatchPatchRouter = {
	source: 'document' | 'releases';
	patch: (document: EntityDocument | PagedDocument, entityId?: string) => GraphPatch;
};

export const AD_HOC_PATCH_ROUTER: Partial<Record<EntityType, Partial<Record<NeighborGroup, AdHocPatchRouter>>>> = {
	artist: {
		aliases: {
			patch: (representation, entityId) => artistAliasPatch(entityId!, representation),
		},
		groups: {
			patch: (representation, entityId) => artistGroupPatch(entityId!, representation),
		},
		members: {
			patch: (representation, entityId) => artistMemberPatch(entityId!, representation),
		}
	},
	label: {
		parent_label: {
			patch: (representation, entityId) => labelParentLabelPatch(entityId!, representation),
		},
		sublabels: {
			patch: (representation, entityId) => labelSublabelPatch(entityId!, representation),
		}
	},
	master: {
		artists: {
			patch: (representation, entityId) => masterArtistPatch(entityId!, representation),
		},
		credited_artists: {
			patch: (representation, entityId) => releaseCreditedArtistPatch(entityId!, representation),
		},
		main_release: {
			patch: (representation, entityId) => masterMainReleasePatch(entityId!, representation),
		},
	},
	release: {
		artists: {
			patch: (representation, entityId) => releaseArtistPatch(entityId!, representation),
		},
		labels: {
			patch: (representation, entityId) => releaseLabelPatch(entityId!, representation),
		},
		companies: {
			patch: (representation, entityId) => releaseCompanyPatch(entityId!, representation),
		},
		credited_artists: {
			patch: (representation, entityId) => releaseCreditedArtistPatch(entityId!, representation),
		},
		linked_master: {
			patch: (representation, entityId) => releaseMasterPatch(entityId!, representation),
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
		master: {
			source: 'document',
			patch: (document) => masterCreditedArtistBatchPatch(document as MasterDocument),
		},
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
