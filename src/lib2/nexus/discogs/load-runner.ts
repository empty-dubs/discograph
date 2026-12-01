import { graph } from '../../graph/graph';
import { plugin as source } from '../../plugins/discogs';
import { LOAD_ACTION_CONFIG } from './patch-config';

import type { EntityDocument, EntityType, NeighborGroup } from '../../plugins/discogs';
import type { GraphNode, GraphPatch } from '../../graph/types';
import type { LoadAction } from './patch-config';

function getLoadAction(node: GraphNode, neighborGroup: NeighborGroup): LoadAction | undefined {
	return LOAD_ACTION_CONFIG[neighborGroup]?.[node.type as EntityType];
}

function getDocumentPatch(
	node: GraphNode,
	loadAction: Extract<LoadAction, { source: 'document' }>
) {
	const document = source.stores.documentStore.get(node.id);

	if (!document) return;

	return loadAction.patch(document);

}

async function getReleasesPatch(
	node: GraphNode,
	loadAction: Extract<LoadAction, { source: 'releases' }>,
	neighborGroup: NeighborGroup
) {
	const response = await source.fetch.fetchPagedDocument(node.type as EntityType, node.externalId, neighborGroup);

	if (!response) return;

	return loadAction.patch(node, response);
}

async function getCustomPatch(
	node: GraphNode,
	loadAction: Extract<LoadAction, { source: 'custom' }>,
	neighborGroup: NeighborGroup
) {
	const document = source.stores.documentStore.get(node.id);

	if (!document) return;

	const fetch = neighborGroup === 'main_release'
		? source.queries.getMainReleaseDocument
		: source.queries.getLinkedMasterDocument;

	const response = await fetch(document as EntityDocument);

	if (!response) return;

	return loadAction.patch(node, response);
}

export async function runPatchLoadAction(
	node: GraphNode,
	neighborGroup: NeighborGroup
): Promise<void> {
	const loadAction = getLoadAction(node, neighborGroup);

	if (!loadAction) return;

	if (source.stores.loadProgress.documentsInFlight.has(node.id)) return;

	source.stores.loadProgress.documentsInFlight.add(node.id);

	try {
		let patch: GraphPatch | undefined;

		switch (loadAction.source) {
			case 'custom':
				patch = await getCustomPatch(node, loadAction, neighborGroup);
				break;
			case 'document':
				patch = getDocumentPatch(node, loadAction);
				break;
			case 'releases':
				patch = await getReleasesPatch(node, loadAction, neighborGroup);
				break;
		}

		if (patch) graph.applyPatchFromExpansion(node.id, patch);
	} finally {
		source.stores.loadProgress.documentsInFlight.delete(node.id);
	}
}
