import { linkNodePatch } from './graph';
import { plugin as source } from '../../../plugins/discogs';

import type {
	ArtistRelease,
	IEntityRepresentation,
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

function artistReleasePatch(artistId: string, release: IEntityRepresentation): GraphPatch {
	const linkType: RelationshipType = 'released';

	return linkNodePatch(artistId, release, linkType, true);
}

function labelReleasePatch(labelId: string, release: IEntityRepresentation): GraphPatch {
	const linkType: RelationshipType = 'on_label';

	return linkNodePatch(labelId, release, linkType, false);
}

function masterVersionPatch(masterId: string, version: IEntityRepresentation): GraphPatch {
	const linkType: RelationshipType = 'version_of';

	return linkNodePatch(masterId, version, linkType, false);
}

export function masterMainReleasePatch(masterId: string, release: IEntityRepresentation): GraphPatch {
	const linkType: RelationshipType = 'version_of';

	return linkNodePatch(masterId, release, linkType, false);
}

export function releaseMasterPatch(releaseId: string, master: IEntityRepresentation): GraphPatch {
	const linkType: RelationshipType = 'version_of';

	return linkNodePatch(releaseId, master, linkType, true);
}

export function artistReleaseBatchPatch(
	artistId: string,
	releases: ArtistRelease[],
	kind: 'master' | 'release'
): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];

	(releases.filter(release => release.type === kind) ?? []).forEach(release => {
		const representation = source.queries.getReleaseRepresentation(release);

		const patch = artistReleasePatch(artistId, representation);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return dedupePatch({ nodes, links });
}

export function labelReleaseBatchPatch(labelId: string, releases: Release[]): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];

	(releases ?? []).forEach(release => {
		const representation = source.queries.getReleaseRepresentation(release);

		const patch = labelReleasePatch(labelId, representation);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return dedupePatch({ nodes, links });
}

export function masterVersionBatchPatch(masterId: string, versions: Release[]): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];

	(versions ?? []).forEach(version => {
		const representation = source.queries.getReleaseRepresentation(version, masterId);

		const patch = masterVersionPatch(masterId, representation);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return dedupePatch({ nodes, links });
}
