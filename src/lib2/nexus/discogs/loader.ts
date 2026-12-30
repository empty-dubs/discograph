import { graph } from '../../graph/graph';
import { plugin as source } from '../../plugins/discogs';
import { resetWorkspace } from '../session';
import { nodePatch } from './patches/graph';
import { AD_HOC_PATCH_ROUTER, BATCH_PATCH_ROUTER } from './patch-router';

import type { EntityDocument, EntityType, IEntityRepresentation, NeighborGroup, PagedDocument } from '../../plugins/discogs';
import type { GraphPatch } from '../../graph/types';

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

	let patch: GraphPatch | undefined;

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


export async function seedFromSearchResult(representation: IEntityRepresentation) {
	resetWorkspace();

	const document = await source.queries.getEntityDocument(representation);

	if (!document) return;

	const patch = nodePatch(representation);

	const node = patch.nodes[0];

	if (!node) return;

	graph.applyPatch(patch);

	graph.presentation.selectNode(node.id);
}

export async function seedFromGraphNode(representation: IEntityRepresentation) {
	const document = await source.queries.getEntityDocument(representation);

	if (!document) return;

	resetWorkspace();

	const entityId = representation.id;

	source.session.documentStore.set(entityId, document);
	source.session.fetchStatus.set(entityId, 'loaded');

	const patch = nodePatch(representation);

	graph.applyPatch(patch);
	graph.presentation.selectNode(entityId);
}
