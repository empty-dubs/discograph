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

	try {
		const document = await source.queries.getEntityDocument(searchResult);

		if (!document) throw new Error('Failed to load entity data.');

		const representation = source.queries.getEntityRepresentation(document, searchResult.type);

		const patch = nodePatch(representation);

		const node = patch.nodes[0];

		if (!node) throw new Error('Could not add entity to the graph.');

		graph.applyPatch(patch);

		source.session.fetchError.clear();

		graph.presentation.selectNode(node.id);
	} catch (err) {
		const errorMessage = err instanceof Error ? err.message : 'Failed to load entity data.';

		source.session.fetchError.set(errorMessage);

		console.error(errorMessage);
	}
}

export async function seedFromGraphNode(node: IEntityRepresentation) {
	try {
		const document = await source.queries.getEntityDocument(node);

		if (!document) throw new Error('Failed to load entity data.');

		resetSession();

		const entityId = node.id;

		source.session.documents.setFetched(entityId, document);

		const patch = nodePatch(node);

		graph.applyPatch(patch);

		source.session.fetchError.clear();

		graph.presentation.selectNode(entityId);
	} catch (err) {
		const errorMessage = err instanceof Error ? err.message : 'Failed to load entity data.';

		source.session.fetchError.set(errorMessage);


		console.error(errorMessage);
	}
}
