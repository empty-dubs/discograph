import { linkNodePatch } from './graph';

import type {
	ArtistRelease,
	EntityRepresentation,
	EntityType,
	RelationshipType,
	Release
} from '../../../plugins/discogs';
import type { GraphLink, GraphNode, GraphPatch } from '../../../graph/types';

function dedupePatch(patch: GraphPatch): GraphPatch {
	const links: GraphLink[] = [];
	const nodes: GraphNode[] = [];
	const knownLinkIds = new Set<string>();
	const knownNodeIds = new Set<string>();

	(patch.nodes ?? []).forEach(node => {
		if (knownNodeIds.has(node.id)) return;

		knownNodeIds.add(node.id);
		nodes.push(node);
	});

	(patch.links ?? []).forEach(link => {
		if (knownLinkIds.has(link.id)) return;

		knownLinkIds.add(link.id);
		links.push(link);
	});

	return { nodes, links };
}

export function artistReleasePatch(artistId: string, release: ArtistRelease, label: string): GraphPatch {
	const nodeType = release.type === 'master' ? 'master' : 'release';
	const linkType: RelationshipType = 'released';

	return linkNodePatch(artistId, release.id, release.title, nodeType, linkType, true, label);
}

export function labelReleasePatch(labelId: string, release: Release): GraphPatch {
	const nodeType: EntityType = 'release';
	const linkType: RelationshipType = 'on_label';

	return linkNodePatch(labelId, release.id, release.title, nodeType, linkType, false);
}

export function masterVersionPatch(masterId: string, version: Release): GraphPatch {
	const nodeType: EntityType = 'release';
	const linkType: RelationshipType = 'version_of';

	return linkNodePatch(
		masterId,
		version.id,
		version.title ?? `Release ${version.id}`,
		nodeType,
		linkType,
		false
	);
}

export function masterMainReleasePatch(release: EntityRepresentation, masterId: string): GraphPatch {
	const nodeType: EntityType = 'release';
	const linkType: RelationshipType = 'version_of';

	return linkNodePatch(masterId, release.externalId, release.entityName ?? '', nodeType, linkType, false);
}

export function releaseMasterPatch(master: EntityRepresentation, releaseId: string): GraphPatch {
	const nodeType: EntityType = 'master';
	const linkType: RelationshipType = 'version_of';

	return linkNodePatch(releaseId, master.externalId, master.entityName ?? '', nodeType, linkType, true);
}

export function artistReleaseBatchPatch(
	artistId: string,
	releases: ArtistRelease[],
	kind: 'master' | 'release'
): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];

	(releases.filter(release => release.type === kind) ?? []).forEach(release => {
		const role = release.role?.toLowerCase();

		const patch = artistReleasePatch(
			artistId,
			release,
			role && role !== 'main' ? role : ''
		);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return dedupePatch({ nodes, links });
}

export function labelReleaseBatchPatch(labelId: string, releases: Release[]): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];

	(releases ?? []).forEach(release => {
		const patch = labelReleasePatch(labelId, release);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return dedupePatch({ nodes, links });
}

export function masterVersionBatchPatch(masterId: string, versions: Release[]): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];

	(versions ?? []).forEach(version => {
		const patch = masterVersionPatch(masterId, version);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return dedupePatch({ nodes, links });
}
