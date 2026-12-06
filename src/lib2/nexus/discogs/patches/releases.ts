import { entityNeighborPatch } from './entity';

import type {
	ArtistRelease,
	EntityType,
	LabelRelease,
	Master,
	MasterVersion,
	RelationshipType,
	Release
} from '../../../plugins/discogs';
import type { GraphLink, GraphNode, GraphPatch } from '../../../graph/types';

function dedupePatch(patch: GraphPatch): GraphPatch {
	const links: GraphLink[] = [];
	const nodes: GraphNode[] = [];
	const knownLinkIds = new Set<string>();
	const knownNodeIds = new Set<string>();

	for (const node of patch.nodes) {
		if (knownNodeIds.has(node.id)) continue;

		knownNodeIds.add(node.id);
		nodes.push(node);
	}

	for (const link of patch.links) {
		if (knownLinkIds.has(link.id)) continue;

		knownLinkIds.add(link.id);
		links.push(link);
	}

	return { nodes, links };
}

export function buildFromArtistReleases(
	artistId: string,
	releases: ArtistRelease[],
	kind: 'master' | 'release'
): GraphPatch {
	const filteredReleases = releases.filter((item) => item.type === kind);
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const linkType: RelationshipType = 'released';

	for (const release of filteredReleases) {
		const nodeType = release.type === 'master' ? 'master' : 'release';
		const role = release.role?.toLowerCase();

		const patch = entityNeighborPatch(
			artistId,
			release.id,
			release.title,
			nodeType,
			linkType,
			true,
			role && role !== 'main' ? role : undefined
		);

		nodes.push(...patch.nodes);

		links.push(...patch.links);
	}

	return dedupePatch({ nodes, links });
}

export function buildFromLabelReleases(labelId: string, releases: LabelRelease[]): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const linkType: RelationshipType = 'on_label';
	const nodeType: EntityType = 'release';

	for (const release of releases) {
		const patch = entityNeighborPatch(labelId, release.id, release.title, nodeType, linkType, false);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	}

	return dedupePatch({ nodes, links });
}

export function buildFromMasterVersions(masterId: string, versions: MasterVersion[]): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const linkType: RelationshipType = 'version_of';
	const nodeType: EntityType = 'release';

	for (const version of versions) {
		const patch = entityNeighborPatch(
			masterId,
			version.id,
			version.title ?? `Release ${version.id}`,
			nodeType,
			linkType,
			false
		);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	}

	return dedupePatch({ nodes, links });
}

export function buildMainReleaseFromMaster(release: Release, masterId: string): GraphPatch {
	const nodeType: EntityType = 'release';
	const linkType: RelationshipType = 'version_of';
	return entityNeighborPatch(masterId, release.id, release.title ?? `Release ${release.id}`, nodeType, linkType, false);
}

export function buildMasterFromRelease(master: Master, releaseId: string): GraphPatch {
	const nodeType: EntityType = 'master';
	const linkType: RelationshipType = 'version_of';
	return entityNeighborPatch(releaseId, master.id, master.title ?? `Master ${master.id}`, nodeType, linkType, true);
}
