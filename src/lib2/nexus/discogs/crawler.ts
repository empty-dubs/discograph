import { graph } from '../../graph/graph';
import { plugin as source } from '../../plugins/discogs';
import { runAdHocPatch } from './loader';

import Crawler from './stores/CrawlState.svelte';

import type { EntityDocument, EntityType, IEntityRepresentation, NeighborGroup } from '../../plugins/discogs';

type QueueItem = { nodeId: string; depth: number };

export function isNeighborCrawlable(
	parentNodeId: string,
	neighbor: IEntityRepresentation
): boolean {
	// return false if inputs malformed
	if (!parentNodeId || neighbor.isBlocked) return false;

	const neighborId = neighbor.id;

	return (
		!graph.expansion.parentChildAdjacencyList.get(parentNodeId)?.has(neighborId)
		&& !graph.expansion.parentChildAdjacencyList.get(neighborId)?.has(parentNodeId)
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

export function getCrawlNeighbors(document: EntityDocument, entityType: EntityType): IEntityRepresentation[] {
	const neighbors: IEntityRepresentation[] = [];
	const crawlableNeighborGroups = source.constants.crawlableEntityNeighborGroups[entityType] ?? [];

	for (const neighborGroup of crawlableNeighborGroups) {
		const relatedEntities = source.queries.getRelatedEntities(document, entityType, neighborGroup);

		relatedEntities.forEach((entity) => neighbors.push(entity));
	}

	return neighbors;
}

export async function runBFSCrawl(seed: IEntityRepresentation): Promise<void> {
	const entityType = seed.type;
	const queue: QueueItem[] = [{ nodeId: seed.id, depth: 0 }];
	const visited = new Set<string>([seed.id]);

	source.session.fetchError.clear();

	try {
		Crawler.beginCrawl();

		while (queue.length > 0) {
			// exit if the crawl is cancelled
			if (Crawler.cancelRequested) break;

			// get the next node from the queue
			const { nodeId, depth } = queue.shift()!;

			// continue if the depth is greater than the maximum depth
			if (depth >= Crawler.depth) continue;

			// get the node from the graph
			const node = graph.data.nodes.get(nodeId);

			// continue if the node is not found
			if (!node) continue;

			// get the document for the node
			const document = await source.queries.getEntityDocument(
				source.queries.getEntityRepresentation({id: node.externalId}, entityType),
				() => source.session.rateLimit.acquireCrawlSlot()
			);

			// continue if the document is not found
			if (!document) continue;

			// get the neighbors for the node
			const neighbors = getCrawlNeighbors(document, entityType);

			// run the ad hoc patches for the neighbors and add them to the queue
			for (const neighbor of neighbors) {
				const neighborId = neighbor.id;

				if (visited.has(neighborId)) continue;

				runAdHocPatch(nodeId, entityType, neighbor);

				visited.add(neighborId);
				queue.push({ nodeId: neighborId, depth: depth + 1 });
			}
		}
	} catch (err) {
		const errorMessage = err instanceof Error ? err.message : 'Crawl failed';

		source.session.fetchError.set(errorMessage);

		console.error(errorMessage);
	} finally {
		Crawler.finishCrawl();
	}
}
