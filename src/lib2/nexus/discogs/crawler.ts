import { graph } from '../../graph/graph';
import { plugin as source } from '../../plugins/discogs';
import { runAdHocPatch } from './loader';
import { crawlState } from './stores/CrawlState.svelte';

import type { EntityDocument, EntityRepresentation, EntityType, NeighborGroup } from '../../plugins/discogs';
import type { GraphNode } from '../../graph/types';

type QueueItem = { nodeId: string; depth: number };

export function isNeighborCrawlable(
	parentNodeId: string,
	neighbor: EntityRepresentation
): boolean {
	// return false if inputs malformed
	if (!parentNodeId || !neighbor.entityType || !neighbor.externalId) return false;

	// return false if the neighbor is blocked
	if (source.fetch.isBlocked(neighbor.entityType, neighbor.externalId)) return false;

	const relatedEntityId = source.compositions.getEntityId(neighbor.entityType, neighbor.externalId);

	return (
		!graph.expansion.parentChildAdjacencyList.get(parentNodeId)?.has(relatedEntityId)
		&& !graph.expansion.parentChildAdjacencyList.get(relatedEntityId)?.has(parentNodeId)
	);
}

export function isNeighborGroupExhausted(
	nodeId: string,
	document: EntityDocument,
	entityType: EntityType,
	neighborGroup: NeighborGroup
): boolean {
	return !source.queries.getRelatedEntities(document, entityType, neighborGroup).some((entity) => isNeighborCrawlable(nodeId, entity));
}

export function getCrawlNeighbors(document: EntityDocument, entityType: EntityType): EntityRepresentation[] {
	const neighbors: EntityRepresentation[] = [];
	const crawlableNeighborGroups = source.constants.crawlableEntityNeighborGroups[entityType] ?? [];

	for (const neighborGroup of crawlableNeighborGroups) {
		const relatedEntities = source.queries.getRelatedEntities(document, entityType, neighborGroup);

		relatedEntities.forEach((entity) => neighbors.push(entity));
	}

	return neighbors;
}

export async function runBFSCrawl(seed: GraphNode): Promise<void> {
	crawlState.beginCrawl();

	const queue: QueueItem[] = [{ nodeId: seed.id, depth: 0 }];
	const visited = new Set<string>([seed.id]);

	source.session.fetchError.clear();

	try {
		while (queue.length > 0) {
			// exit if the crawl is cancelled
			if (crawlState.cancelRequested) break;

			// get the next node from the queue
			const { nodeId, depth } = queue.shift()!;

			// continue if the depth is greater than the maximum depth
			if (depth >= crawlState.depth) continue;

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

			// run the ad hoc patches for the neighbors and add them to the queue
			for (const neighbor of neighbors) {
				const neighborId = source.compositions.getEntityId(neighbor.entityType, neighbor.externalId);

				if (visited.has(neighborId)) continue;

				runAdHocPatch(nodeId, neighbor.entityType, neighbor.neighborGroup!, neighbor);

				visited.add(neighborId);
				queue.push({ nodeId: neighborId, depth: depth + 1 });
			}
		}
	} catch (err) {
		source.session.fetchError.set(err instanceof Error ? err.message : 'Crawl failed');
	} finally {
		crawlState.finishCrawl();
	}
}
