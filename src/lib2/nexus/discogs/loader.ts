import { graph } from '../../graph/graph';
import { plugin as source } from '../../plugins/discogs';
import { resetWorkspace } from '../session';
import { searchResultPatch } from './patches/searchResult';
import { PATCH_CONFIG } from './patch-config';

import type { EntityDocument, EntityType, NeighborGroup, PagedDocument, SearchResult } from '../../plugins/discogs';
import type { GraphNode, GraphPatch } from '../../graph/types';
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


export async function seedFromSearchResult(result: SearchResult) {
	resetWorkspace();

	const document = await source.queries.getEntityDocument(result.type, result.id);

	if (!document) return;

	const patch = searchResultPatch(document, result.type);

	if (!patch.nodes[0]) return;

	graph.data.applyPatch(patch);

	const entityId = source.compositions.getEntityId(result.type, result.id);

	graph.presentation.selectNode(entityId);
}

export async function seedFromGraphNode(node: GraphNode) {
	const document = await source.queries.getEntityDocument(node.type as EntityType, node.externalId);

	if (!document) return;

	resetWorkspace();

	source.stores.documentStore.set(node.id, document);
	source.stores.fetchStatus.set(node.id, 'loaded');

	const patch = { nodes: [node], links: [] };

	graph.data.applyPatch(patch);
	graph.presentation.selectNode(node.id);
}
