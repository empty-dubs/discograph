import { plugin as source } from '../../../plugins/discogs';

import { linkNodePatch } from './graph';

import type {
	EntityRepresentation,
	EntityType,
	LabelDocument,
	RelationshipType,
	ReleaseDocument
} from '../../../plugins/discogs';
import type { GraphLink, GraphNode, GraphPatch } from '../../../graph/types';

export function labelSublabelPatch(sublabel: EntityRepresentation, labelId: string): GraphPatch {
	const linkType: RelationshipType = 'sublabel_of';

	return linkNodePatch(labelId, sublabel.externalId, sublabel.entityName ?? '', sublabel.entityType, linkType, false);
}

export function labelParentLabelPatch(parentLabel: EntityRepresentation, labelId: string): GraphPatch {
	const linkType: RelationshipType = 'sublabel_of';

	return linkNodePatch(labelId, parentLabel.externalId, parentLabel.entityName ?? '', parentLabel.entityType, linkType, true);
}

export function releaseLabelPatch(label: EntityRepresentation, releaseId: string): GraphPatch {
	const linkType: RelationshipType = 'on_label';

	return linkNodePatch(releaseId, label.externalId, label.entityName ?? '', label.entityType, linkType, true);
}

export function releaseCompanyPatch(company: EntityRepresentation, releaseId: string): GraphPatch {
	const linkType: RelationshipType = 'company_on';

	return linkNodePatch(
		releaseId, company.externalId, company.entityName ?? '', company.entityType, linkType, false,
		company.relationshipLabel?.toLowerCase() ?? ''
	);
}

export function labelBatchPatch(label: LabelDocument): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const nodeType: EntityType = 'label';
	const parentNodeId = source.compositions.getEntityId(nodeType, label.id);

	source.queries.getRelatedEntities(label, 'label', 'sublabels').forEach(sublabel => {
		const patch = labelSublabelPatch(sublabel, parentNodeId);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	source.queries.getRelatedEntities(label, 'label', 'parent_label').forEach(parentLabel => {
		const patch = labelParentLabelPatch(parentLabel, parentNodeId);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return { nodes, links };
}

export function releaseLabelBatchPatch(release: ReleaseDocument): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const parentNodeType: EntityType = 'release';
	const parentNodeId = source.compositions.getEntityId(parentNodeType, release.id);

	source.queries.getRelatedEntities(release, 'release', 'labels').forEach(label => {
		const patch = releaseLabelPatch(label, parentNodeId);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return { nodes, links };
}

export function releaseCompanyBatchPatch(release: ReleaseDocument): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const parentNodeType: EntityType = 'release';
	const parentNodeId = source.compositions.getEntityId(parentNodeType, release.id);

	source.queries.getRelatedEntities(release, 'release', 'companies').forEach(company => {
		const patch = releaseCompanyPatch(company, parentNodeId);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return { nodes, links };
}
