import { plugin as source } from '../../../plugins/discogs';

import { linkNodePatch } from './graph';

import type {
	IEntityRepresentation,
	EntityType,
	LabelDocument,
	RelationshipType,
	ReleaseDocument
} from '../../../plugins/discogs';
import type { GraphLink, GraphNode, GraphPatch } from '../../../graph/types';

export function labelSublabelPatch(labelId: string, sublabel: IEntityRepresentation): GraphPatch {
	const linkType: RelationshipType = 'sublabel_of';

	return linkNodePatch(labelId, sublabel, linkType, false);
}

export function labelParentLabelPatch(labelId: string, parentLabel: IEntityRepresentation): GraphPatch {
	const linkType: RelationshipType = 'sublabel_of';

	return linkNodePatch(labelId, parentLabel, linkType, true);
}

export function releaseLabelPatch(releaseId: string, label: IEntityRepresentation): GraphPatch {
	const linkType: RelationshipType = 'on_label';

	return linkNodePatch(releaseId, label, linkType, true);
}

export function releaseCompanyPatch(releaseId: string, company: IEntityRepresentation): GraphPatch {
	const linkType: RelationshipType = 'company_on';

	return linkNodePatch(releaseId, company, linkType, false);
}

export function labelBatchPatch(label: LabelDocument): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const nodeType: EntityType = 'label';
	const parentNodeId = source.compositions.getEntityId(nodeType, label.id);

	source.queries.getRelatedEntities(label, 'label', 'sublabels').forEach(sublabel => {
		const patch = labelSublabelPatch(parentNodeId, sublabel);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	source.queries.getRelatedEntities(label, 'label', 'parent_label').forEach(parentLabel => {
		const patch = labelParentLabelPatch(parentNodeId, parentLabel);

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

	source.queries.getRelatedEntities(release, 'release', 'companies').forEach(company => {
		const patch = releaseCompanyPatch(parentNodeId, company);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return { nodes, links };
}
