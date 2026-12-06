import { plugin as source } from '../../../plugins/discogs';

import { entityNeighborPatch } from './entity';

import type { EntityType, Label, RelationshipType, Release } from '../../../plugins/discogs';
import type { GraphLink, GraphNode, GraphPatch } from '../../../graph/types';

export function buildFromLabel(label: Label): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const nodeType: EntityType = 'label';
	const linkType: RelationshipType = 'sublabel_of';
	const parentNodeId = source.compositions.getEntityId(nodeType, label.id);

	for (const sublabel of label.sublabels ?? []) {
		const patch = entityNeighborPatch(parentNodeId, sublabel.id, sublabel.name, nodeType, linkType, false);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	}

	if (label.parent_label) {
		const patch = entityNeighborPatch(parentNodeId, label.parent_label.id, label.parent_label.name, nodeType, linkType, true);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	}

	return { nodes, links };
}

export function buildLabelsFromRelease(release: Release): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const parentNodeType: EntityType = 'release';
	const nodeType: EntityType = 'label';
	const linkType: RelationshipType = 'on_label';
	const parentNodeId = source.compositions.getEntityId(parentNodeType, release.id);

	for (const label of release.labels ?? []) {
		const patch = entityNeighborPatch(parentNodeId, label.id, label.name, nodeType, linkType, true);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	}

	return { nodes, links };
}

export function buildCompaniesFromRelease(release: Release): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const parentNodeType: EntityType = 'release';
	const nodeType: EntityType = 'label';
	const linkType: RelationshipType = 'company_on';
	const parentNodeId = source.compositions.getEntityId(parentNodeType, release.id);

	for (const company of release.companies ?? []) {
		const patch = entityNeighborPatch(
			parentNodeId,
			company.id,
			company.name,
			nodeType,
			linkType,
			false,
			company.entity_type_name?.toLowerCase()
		);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	}

	return { nodes, links };
}
