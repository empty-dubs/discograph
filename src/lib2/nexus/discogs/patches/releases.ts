import { plugin as source } from '../../../plugins/discogs';

import { createLink, createNode } from '../../../graph/factory';

import { dedupePatch } from './dedupe';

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

function listingLabel(item: { title?: string; name?: string; artist?: string }): string {
	return item.title || item.name || item.artist || 'Unknown release';
}

export function buildFromArtistReleases(
	artistId: string,
	releases: ArtistRelease[],
	kind: 'master' | 'release'
): GraphPatch {
	const filtered = releases.filter((item) => item.type === kind);
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const linkType: RelationshipType = 'released';

	for (const item of filtered) {
		const nodeType = item.type === 'master' ? 'master' : 'release';
		const nodeId = source.compositions.getEntityId(nodeType, item.id);
		const linkId = source.compositions.getRelationshipId(artistId, linkType, nodeId);

		nodes.push(createNode(nodeId, nodeType, item.title, item.id));

		const role = item.role?.toLowerCase();

		links.push(
			createLink(
				linkId,
				artistId,
				nodeId,
				linkType,
				undefined,
				undefined,
				role && role !== 'main' ? role : undefined
			)
		);
	}

	return dedupePatch({ nodes, links });
}

export function buildFromLabelReleases(labelId: string, releases: LabelRelease[]): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const linkType: RelationshipType = 'on_label';
	const nodeType: EntityType = 'release';

	for (const item of releases) {
		const nodeId = source.compositions.getEntityId(nodeType, item.id);
		const linkId = source.compositions.getRelationshipId(nodeId, linkType, labelId);

		nodes.push(createNode(nodeId, nodeType, listingLabel(item), item.id));
		links.push(createLink(linkId, labelId, nodeId, linkType, nodeId, labelId));
	}

	return dedupePatch({ nodes, links });
}

export function buildFromMasterVersions(masterId: string, versions: MasterVersion[]): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const linkType: RelationshipType = 'version_of';
	const nodeType: EntityType = 'release';

	for (const version of versions) {
		const nodeId = source.compositions.getEntityId(nodeType, version.id);
		const linkId = source.compositions.getRelationshipId(masterId, linkType, nodeId);

		nodes.push(createNode(nodeId, nodeType, version.title ?? `Release ${version.id}`, version.id));
		links.push(createLink(linkId, masterId, nodeId, linkType, nodeId, masterId));
	}

	return dedupePatch({ nodes, links });
}

export function buildMainReleaseFromMaster(release: Release, masterId: string): GraphPatch {
	const nodeType: EntityType = 'release';
	const linkType: RelationshipType = 'version_of';
	const nodeId = source.compositions.getEntityId(nodeType, release.id);
	const linkId = source.compositions.getRelationshipId(nodeId, linkType, masterId);

	return {
		nodes: [createNode(nodeId, nodeType, release.title ?? `Release ${release.id}`, release.id)],
		links: [createLink(linkId, masterId, nodeId, linkType, nodeId, masterId)]
	};
}

export function buildMasterFromRelease(master: Master, releaseId: string): GraphPatch {
	const nodeType: EntityType = 'master';
	const linkType: RelationshipType = 'version_of';
	const nodeId = source.compositions.getEntityId(nodeType, master.id);
	const linkId = source.compositions.getRelationshipId(releaseId, linkType, nodeId);

	return {
		nodes: [createNode(nodeId, nodeType, master.title ?? `Master ${master.id}`, master.id)],
		links: [createLink(linkId, releaseId, nodeId, linkType)]
	};
}
