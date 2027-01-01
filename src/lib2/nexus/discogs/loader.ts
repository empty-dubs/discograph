import { graph } from '../../graph/graph';
import { plugin as source } from '../../plugins/discogs';
import { resetSession } from '../session';
import { nodePatch } from './patches/graph';
import { AD_HOC_PATCH_ROUTER, BATCH_PATCH_ROUTER } from './patch-router';

import type { EntityDocument, EntityType, IEntityRepresentation, NeighborGroup, PagedDocument } from '../../plugins/discogs';

export function runAdHocPatch(
	entityId: string,
	entityType: EntityType,
	neighbor: IEntityRepresentation
){
	const patchRouter = AD_HOC_PATCH_ROUTER[entityType]?.[neighbor.neighborGroup!];

	if (!patchRouter) return;

	const patch = patchRouter.patch(neighbor, entityId);

	if (patch) graph.applyNeighborPatch(patch, entityId);
}

export function runBatchPatch(
	entityId: string,
	entityType: EntityType,
	neighborGroup: NeighborGroup,
	document: EntityDocument | PagedDocument
){
	const patchRouter = BATCH_PATCH_ROUTER[neighborGroup]?.[entityType];

	if (!patchRouter) return;

	let patch;

	switch (patchRouter.source) {
		case 'document':
			patch = patchRouter.patch(document);
			break;
		case 'releases':
			patch = patchRouter.patch(document, entityId);
			break;
	}

	if (patch) graph.applyPatch(patch, entityId);
}


export async function seedFromSearchResult(searchResult: IEntityRepresentation) {
	resetSession();

	const document = await source.queries.getEntityDocument(searchResult);

	if (!document) return;

	const representation = source.queries.getEntityRepresentation(document, searchResult.type);

	const patch = nodePatch(representation);

	const node = patch.nodes[0];

	if (!node) return;

	graph.applyPatch(patch);

	graph.presentation.selectNode(node.id);
}

export async function seedFromGraphNode(representation: IEntityRepresentation) {
	const document = await source.queries.getEntityDocument(representation);

	if (!document) return;

	resetSession();

	const entityId = representation.id;

	source.session.documents.setFetched(entityId, document);

	const patch = nodePatch(representation);

	graph.applyPatch(patch);
	graph.presentation.selectNode(entityId);
}
