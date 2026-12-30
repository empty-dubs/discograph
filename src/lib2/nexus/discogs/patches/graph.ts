import { plugin as source } from '../../../plugins/discogs';

import type { IEntityRepresentation, RelationshipType } from '../../../plugins/discogs';
import type { GraphLink, GraphNode, GraphPatch } from '../../../graph/types';

function createNode(
	representation: IEntityRepresentation
): GraphNode {
	return {
		id: representation.id,
		type: representation.type,
		label: representation.name ?? '',
		externalId: representation.externalId
	};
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

export function linkNodePatch(
    entityId: string,
    neighbor: IEntityRepresentation,
    linkType: RelationshipType,
    isParent: boolean,
): GraphPatch {
	const neighborId = neighbor.id;

    const linkId = isParent
        ? source.compositions.getRelationshipId(entityId, linkType, neighborId)
        : source.compositions.getRelationshipId(neighborId, linkType, entityId);

    const nodePatch = createNode(neighbor);
    const linkPatch = isParent
        ? createLink(linkId, entityId, neighborId, linkType, entityId, neighborId, neighbor.relationshipLabel?.toLowerCase() ?? '')
        : createLink(linkId, entityId, neighborId, linkType, neighborId, entityId, neighbor.relationshipLabel?.toLowerCase() ?? '');

	return {
		nodes: [nodePatch],
		links: [linkPatch]
	};
}

export function nodePatch(representation: IEntityRepresentation): GraphPatch {
	return {
		nodes: [createNode(representation)],
		links: []
	};
}
