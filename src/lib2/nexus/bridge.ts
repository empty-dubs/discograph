import { graph } from '../graph/graph';
import { defaultNodePresentation } from '../graph/presentation';
import { plugin as source } from '../plugins/discogs';
import { searchResultPatch } from './discogs/patches/searchResult';

import type { GraphNode } from '../graph/types';
import type { NodePresentation } from '../graph/presentation';
import type { EntityType, SearchResult } from '../plugins/discogs';

export function clearSession() {
	source.session.clear();
	graph.clear();
}

export function nodePresentation(type: string): NodePresentation {
	const config = source.presentation.entities[type];

	if (config) return { color: config.color, radius: config.radius };

	return defaultNodePresentation;
}

export async function seedFromSearchResult(result: SearchResult) {
	clearSession();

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

	clearSession();

	source.stores.documentStore.set(node.id, document);
	source.stores.fetchStatus.set(node.id, 'loaded');

	const patch = { nodes: [node], links: [] };

	graph.data.applyPatch(patch);
	graph.presentation.selectNode(node.id);
}
