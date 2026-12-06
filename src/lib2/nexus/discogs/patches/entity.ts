import { plugin as source } from '../../../plugins/discogs';

import type { EntityDocument, EntityType, RelationshipType } from '../../../plugins/discogs';
import type { GraphLink, GraphNode, GraphPatch } from '../../../graph/types';

function createNode(
	id: string,
	type: string,
	label: string,
	externalId: number
): GraphNode {
	return { id, type, label, externalId };
}

function createLink(
	id: string,
	parent: string,
	child: string,
	type: string,
	head?: string,
	tail?: string,
	label?: string,
): GraphLink {
	return {id, parent, child, type, head, tail, label};
}

export function entityNeighborPatch(
    entityId: string,
    neighborId: number,
    neighborName: string,
    neighborType: EntityType,
    linkType: RelationshipType,
    isParent: boolean,
    label?: string,
): GraphPatch {
	const neighborEntityId = source.compositions.getEntityId(neighborType, neighborId);

    const linkId = isParent
        ? source.compositions.getRelationshipId(entityId, linkType, neighborEntityId)
        : source.compositions.getRelationshipId(neighborEntityId, linkType, entityId);

    const nodePatch = createNode(neighborEntityId, neighborType, neighborName, neighborId);
    const linkPatch = isParent
        ? createLink(linkId, entityId, neighborEntityId, linkType, entityId, neighborEntityId, label)
        : createLink(linkId, entityId, neighborEntityId, linkType, neighborEntityId, entityId, label);

	return {
		nodes: [nodePatch],
		links: [linkPatch]
	};
}

export function searchResultPatch(document: EntityDocument, entityType: EntityType): GraphPatch {
	return {
		nodes: [
			createNode(
				source.compositions.getEntityId(entityType, document.id),
				entityType,
				source.queries.getEntityDisplayName(document, entityType),
				document.id
			)
		],
		links: []
	};
}
