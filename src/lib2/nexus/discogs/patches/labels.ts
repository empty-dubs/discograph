import { plugin as source } from '../../../plugins/discogs';

import { linkNodePatch } from './graph';

import type { EntityType, Label, LabelDocument, RelationshipType, ReleaseDocument, ReleaseCompany } from '../../../plugins/discogs';
import type { GraphLink, GraphNode, GraphPatch } from '../../../graph/types';

export function labelSublabelPatch(labelId: string, sublabel: Label): GraphPatch {
	const nodeType: EntityType = 'label';
	const linkType: RelationshipType = 'sublabel_of';

	return linkNodePatch(labelId, sublabel.id, sublabel.name, nodeType, linkType, false);
}

export function labelParentLabelPatch(labelId: string, parentLabel: Label): GraphPatch {
	const nodeType: EntityType = 'label';
	const linkType: RelationshipType = 'sublabel_of';

	return linkNodePatch(labelId, parentLabel.id, parentLabel.name, nodeType, linkType, true);
}

export function releaseLabelPatch(releaseId: string, label: Label): GraphPatch {
	const nodeType: EntityType = 'label';
	const linkType: RelationshipType = 'on_label';

	return linkNodePatch(releaseId, label.id, label.name, nodeType, linkType, true);
}

export function releaseCompanyPatch(releaseId: string, company: ReleaseCompany): GraphPatch {
	const nodeType: EntityType = 'label';
	const linkType: RelationshipType = 'company_on';

	return linkNodePatch(releaseId, company.id, company.name, nodeType, linkType, false, company.entity_type_name?.toLowerCase() ?? '');
}

export function labelBatchPatch(label: LabelDocument): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const nodeType: EntityType = 'label';
	const parentNodeId = source.compositions.getEntityId(nodeType, label.id);

	(label.sublabels ?? []).forEach(sublabel => {
		const patch = labelSublabelPatch(parentNodeId, sublabel);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	if (label.parent_label) {
		const patch = labelParentLabelPatch(parentNodeId, label.parent_label);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	}

	return { nodes, links };
}

export function releaseLabelBatchPatch(release: ReleaseDocument): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const parentNodeType: EntityType = 'release';
	const parentNodeId = source.compositions.getEntityId(parentNodeType, release.id);

	(release.labels ?? []).forEach(label => {
		const patch = releaseLabelPatch(parentNodeId, label);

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

	(release.companies ?? []).forEach(company => {
		const patch = releaseCompanyPatch(parentNodeId, company);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return { nodes, links };
}
