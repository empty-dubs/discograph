import { graph } from '../../graph/graph';
import { plugin as source } from '../../plugins/discogs';
import { LOAD_ACTION_CONFIG } from './patch-config';

import type { EntityDocument, EntityType, NeighborGroup, PagedDocument } from '../../plugins/discogs';
import type { GraphPatch } from '../../graph/types';
import type { LoadAction } from './patch-config';

function getLoadAction(entityType: EntityType, neighborGroup: NeighborGroup): LoadAction | undefined {
	return LOAD_ACTION_CONFIG[neighborGroup]?.[entityType];
}

export async function runPatchLoadAction(
	entityId: string,
	entityType: EntityType,
	neighborGroup: NeighborGroup,
	document: EntityDocument | PagedDocument
): Promise<void> {
	const loadAction = getLoadAction(entityType, neighborGroup);

	if (!loadAction) return;

	if (source.stores.loadProgress.documentsInFlight.has(entityId)) return;

	source.stores.loadProgress.documentsInFlight.add(entityId);

	try {
		let patch: GraphPatch | undefined;

		switch (loadAction.source) {
			case 'custom':
				const fetch = neighborGroup === 'main_release'
					? source.queries.getMainReleaseDocument
					: source.queries.getLinkedMasterDocument;

				const neighborDocument = await fetch(document as EntityDocument);

				if (!neighborDocument) return;

				patch = loadAction.patch(neighborDocument, entityId);
				break;
			case 'document':
				patch = loadAction.patch(document);
				break;
			case 'releases':
				patch = loadAction.patch(document, entityId);
				break;
		}

		if (patch) graph.applyPatchFromExpansion(entityId, patch);
	} finally {
		source.stores.loadProgress.documentsInFlight.delete(entityId);
	}
}
