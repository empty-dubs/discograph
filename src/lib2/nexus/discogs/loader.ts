import { graph } from '../../graph/graph';
import { plugin as source } from '../../plugins/discogs';
import { resetWorkspace } from '../session';
import { nodePatch } from './patches/graph';
import { AD_HOC_PATCH_ROUTER, BATCH_PATCH_ROUTER } from './patch-router';

import type { EntityDocument, EntityRepresentation, EntityType, NeighborGroup, PagedDocument, SearchResult } from '../../plugins/discogs';
import type { GraphNode, GraphPatch } from '../../graph/types';

export function runAdHocPatch(
	entityId: string,
	entityType: EntityType,
	neighborGroup: NeighborGroup,
	representation: EntityRepresentation
){
	const patchRouter = AD_HOC_PATCH_ROUTER[entityType]?.[neighborGroup];

	if (!patchRouter) return;

	const patch = patchRouter.patch(representation, entityId);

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


export async function seedFromSearchResult(result: SearchResult) {
	resetWorkspace();

	const document = await source.queries.getEntityDocument(result.type, result.id);

	if (!document) return;

	const patch = nodePatch(document, result.type);

	if (!patch.nodes[0]) return;

	graph.applyPatch(patch);

	const entityId = source.compositions.getEntityId(result.type, result.id);

	graph.presentation.selectNode(entityId);
}

export async function seedFromGraphNode(node: GraphNode) {
	const document = await source.queries.getEntityDocument(node.type as EntityType, node.externalId);

	if (!document) return;

	resetWorkspace();

	source.session.documentStore.set(node.id, document);
	source.session.fetchStatus.set(node.id, 'loaded');

	const patch = { nodes: [node], links: [] };

	graph.applyPatch(patch);
	graph.presentation.selectNode(node.id);
}
