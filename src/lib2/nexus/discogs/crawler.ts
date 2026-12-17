import { graph } from '../../graph/graph';
import { plugin as source } from '../../plugins/discogs';
import { runBatchPatch } from './loader';
import { crawlState } from './stores/CrawlState.svelte';

import type { EntityDocument, EntityRepresentation, EntityType, NeighborGroup } from '../../plugins/discogs';
import type { GraphNode } from '../../graph/types';

type QueueItem = { nodeId: string; depth: number };

export function isNeighborCrawlable(
	parentNodeId: string,
	neighborEntityType: EntityType,
	neighborExternalId: number
): boolean {
	const relatedEntityId = source.compositions.getEntityId(neighborEntityType, neighborExternalId);

	return (
		!source.fetch.isBlocked(neighborEntityType, neighborExternalId) &&
		!graph.expansion.parentChildAdjacencyList.get(parentNodeId)?.has(relatedEntityId) &&
		!graph.expansion.parentChildAdjacencyList.get(relatedEntityId)?.has(parentNodeId)
	);
}

export function isNeighborGroupExhausted(
	nodeId: string,
	document: EntityDocument,
	entityType: EntityType,
	neighborGroup: NeighborGroup
): boolean {
	const neighborEntityType = source.constants.relatedEntityTypeMap[neighborGroup];

	if (!neighborEntityType) return true;

	return !source.queries.getRelatedEntities(document, entityType, neighborGroup).some((entity) =>
		isNeighborCrawlable(nodeId, entity.entityType ?? neighborEntityType, entity.externalId)
	);
}

export function getCrawlNeighbors(document: EntityDocument, entityType: EntityType): EntityRepresentation[] {
	const neighbors = new Set<EntityRepresentation>();
	const crawlableNeighborGroups = source.constants.crawlableEntityNeighborGroups[entityType] ?? [];

	for (const neighborGroup of crawlableNeighborGroups) {
		const relatedEntities = source.queries.getRelatedEntities(document, entityType, neighborGroup);

		relatedEntities.forEach((entity) => neighbors.add(entity));
	}

	return [...neighbors];
}

export async function runBFSCrawl(seed: GraphNode): Promise<void> {
	crawlState.beginCrawl();

	const queue: QueueItem[] = [{ nodeId: seed.id, depth: 0 }];
	const visited = new Set<string>();

	source.session.fetchError.clear();

	try {
		while (queue.length > 0) {
			// exit if the crawl is cancelled
			if (crawlState.cancelRequested) break;

			// get the next node from the queue
			const { nodeId, depth } = queue.shift()!;

			// continue if the node has been visited or the depth is greater than the maximum depth
			if (visited.has(nodeId) || depth >= crawlState.depth) continue;

			// add the node to the visited set
			visited.add(nodeId);

			// get the node from the graph
			const node = graph.data.nodes.get(nodeId);

			// continue if the node is not found
			if (!node) continue;

			const entityType = node.type as EntityType;

			// get the document for the node
			const document = await source.queries.getEntityDocument(
				entityType,
				node.externalId,
				() => source.session.rateLimit.acquireCrawlSlot()
			);

			// continue if the document is not found
			if (!document) continue;

			// get the neighbors for the node
			const neighbors = getCrawlNeighbors(document, entityType);

			// push the neighbors to the queue
			for (const neighbor of neighbors) {
				queue.push({
					nodeId: source.compositions.getEntityId(neighbor.entityType as EntityType, neighbor.externalId),
					depth: depth + 1
				});
			}
			const crawlableNeighborGroups = source.constants.crawlableEntityNeighborGroups[entityType] ?? [];
			// run the patch load actions for the node
			for (const neighborGroup of crawlableNeighborGroups) {
				if (!isNeighborGroupExhausted(nodeId, document, entityType, neighborGroup)) {
					runBatchPatch(nodeId, entityType, neighborGroup, document);
				}
			}
		}
	} catch (err) {
		source.session.fetchError.set(err instanceof Error ? err.message : 'Crawl failed');
	} finally {
		crawlState.finishCrawl();
	}
}
