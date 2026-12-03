import { graph } from '../../graph/graph';
import { plugin as source } from '../../plugins/discogs';
import { runPatch } from './patch';
import { crawlState } from './stores/CrawlState.svelte';
import { rateLimit } from '../../sources/discogs/stores/rate-limit.svelte';

import type { EntityDocument, EntityType, NavigationPayload, NeighborGroup } from '../../plugins/discogs';
import type { GraphNode } from '../../graph/types';

type QueueItem = { nodeId: string; depth: number };

function isNeighborGroupExhausted(
	nodeId: string,
	document: EntityDocument,
	neighborGroup: NeighborGroup
): boolean {
	const relatedEntities = source.queries.getRelatedEntities(document, crawlState.entityType, neighborGroup);

	const eligibleNeighbors = relatedEntities.filter((entity) => {
		const relatedEntityId = source.compositions.getEntityId(crawlState.entityType, entity.externalId);

		return (
			!source.fetch.isBlocked(crawlState.entityType, entity.externalId)
			&& !graph.expansion.parentChildAdjacencyList.get(nodeId)?.has(relatedEntityId)
			&& !graph.expansion.parentChildAdjacencyList.get(relatedEntityId)?.has(nodeId)
		);
	});

	return eligibleNeighbors.length === 0;
}

export function getCrawlNeighbors(document: EntityDocument): NavigationPayload[] {
	const neighbors = new Set<NavigationPayload>();

	for (const neighborGroup of crawlState.neighborGroups) {
		const relatedEntities = source.queries.getRelatedEntities( document, crawlState.entityType, neighborGroup);

		relatedEntities.forEach((entity) => neighbors.add(entity));
	}

	return [...neighbors];
}

export async function runBFSCrawl(seed: GraphNode): Promise<void> {
	crawlState.beginCrawl();

	const queue: QueueItem[] = [{ nodeId: seed.id, depth: 0 }];
	const visited = new Set<string>();

	source.stores.fetchError.clear();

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

			// get the document for the node
			const document = await source.queries.getEntityDocument(
				node.type as EntityType,
				node.externalId,
				() => rateLimit.acquireCrawlSlot()
			);

			// continue if the document is not found
			if (!document) continue;

			// get the neighbors for the node
			const neighbors = getCrawlNeighbors(document);

			// push the neighbors to the queue
			for (const neighbor of neighbors) {
				queue.push({
					nodeId: source.compositions.getEntityId(neighbor.entityType as EntityType, neighbor.externalId),
					depth: depth + 1
				});
			}

			// run the patch load actions for the node
			for (const neighborGroup of crawlState.neighborGroups) {
				if (!isNeighborGroupExhausted(nodeId, document, neighborGroup)) await runPatch(nodeId, crawlState.entityType, neighborGroup, document);
			}
		}
	} catch (err) {
		source.stores.fetchError.set(err instanceof Error ? err.message : 'Crawl failed');
	} finally {
		crawlState.finishCrawl();
	}
}
