import { graph } from '../../graph/graph';
import { plugin as source } from '../../plugins/discogs';
import { PATCH_CONFIG } from './patch-config';

import type { EntityDocument, EntityType, NeighborGroup, PagedDocument } from '../../plugins/discogs';
import type { GraphPatch } from '../../graph/types';
import type { PatchConfig } from './patch-config';

function getPatchConfig(entityType: EntityType, neighborGroup: NeighborGroup): PatchConfig | undefined {
	return PATCH_CONFIG[neighborGroup]?.[entityType];
}

export async function runPatch(
	entityId: string,
	entityType: EntityType,
	neighborGroup: NeighborGroup,
	document: EntityDocument | PagedDocument
): Promise<void> {
	const patchConfig = getPatchConfig(entityType, neighborGroup);

	if (!patchConfig) return;

	let patch: GraphPatch | undefined;

	switch (patchConfig.source) {
		case 'custom':
			const fetch = neighborGroup === 'main_release'
				? source.queries.getMainReleaseDocument
				: source.queries.getLinkedMasterDocument;

			const neighborDocument = await fetch(document as EntityDocument);

			if (!neighborDocument) return;

			patch = patchConfig.patch(neighborDocument, entityId);
			break;
		case 'document':
			patch = patchConfig.patch(document);
			break;
		case 'releases':
			patch = patchConfig.patch(document, entityId);
			break;
	}

	if (patch) graph.applyPatchFromExpansion(entityId, patch);
}
