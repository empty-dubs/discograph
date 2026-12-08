import { plugin as source } from '../../../plugins/discogs';

import { linkNodePatch } from './graph';

import type { Artist, EntityType, Master, RelationshipType, Release, ReleaseArtist } from '../../../plugins/discogs';
import type { GraphLink, GraphNode, GraphPatch } from '../../../graph/types';

export function artistAliasPatch(artistId: string, alias: Artist): GraphPatch {
	const nodeType: EntityType = 'artist';
	const linkType: RelationshipType = 'alias_of';

	return linkNodePatch(artistId, alias.id, alias.name, nodeType, linkType, false);
}

export function artistGroupPatch(artistId: string, group: Artist): GraphPatch {
	const nodeType: EntityType = 'artist';
	const linkType: RelationshipType = 'member_of';

	return linkNodePatch(artistId, group.id, group.name, nodeType, linkType, true);
}

export function artistMemberPatch(artistId: string, member: Artist): GraphPatch {
	const nodeType: EntityType = 'artist';
	const linkType: RelationshipType = 'member_of';

	return linkNodePatch(artistId, member.id, member.name, nodeType, linkType, false);
}

export function masterArtistPatch(masterId: string, artist: Artist): GraphPatch {
	const nodeType: EntityType = 'artist';
	const linkType: RelationshipType = 'released';

	return linkNodePatch(masterId, artist.id, artist.name, nodeType, linkType, false);
}

export function releaseArtistPatch(releaseId: string, artist: Artist): GraphPatch {
	const nodeType: EntityType = 'artist';
	const linkType: RelationshipType = 'released';

	return linkNodePatch(releaseId, artist.id, artist.name, nodeType, linkType, false);
}

export function releaseCreditedArtistPatch(releaseId: string, artist: ReleaseArtist, trackNumber?: number): GraphPatch {
	const nodeType: EntityType = 'artist';
	const linkType: RelationshipType = 'credited_on';

	return linkNodePatch(
		releaseId, artist.id, artist.name, nodeType, linkType, false,
		`${trackNumber ? `track ${trackNumber + 1} — ` : ''}${artist.role?.toLowerCase() ?? ''}`
	);
}

export function artistBatchPatch(artist: Artist): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const nodeType: EntityType = 'artist';
	const parentNodeId = source.compositions.getEntityId(nodeType, artist.id);

	(artist.members ?? []).forEach(member => {
		const patch = artistMemberPatch(parentNodeId, member);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	(artist.groups ?? []).forEach(group => {
		const patch = artistGroupPatch(parentNodeId, group);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});
	return { nodes, links };
}

export function artistAliasBatchPatch(artist: Artist): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const nodeType: EntityType = 'artist';
	const parentNodeId = source.compositions.getEntityId(nodeType, artist.id);

	(artist.aliases ?? []).forEach(alias => {
		const patch = artistAliasPatch(parentNodeId, alias);
		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return { nodes, links };
}

export function masterArtistBatchPatch(master: Master): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const parentNodeType: EntityType = 'master';
	const parentNodeId = source.compositions.getEntityId(parentNodeType, master.id);

	(master.artists ?? []).forEach(artist => {
		const patch = masterArtistPatch(parentNodeId, artist);
		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return { nodes, links };
}

export function releaseArtistBatchPatch(release: Release): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const parentNodeType: EntityType = 'release';
	const parentNodeId = source.compositions.getEntityId(parentNodeType, release.id);

	(release.artists ?? []).forEach(artist => {
		const patch = releaseArtistPatch(parentNodeId, artist);
		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return { nodes, links };
}

export function releaseCreditedArtistBatchPatch(release: Release): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const parentNodeType: EntityType = 'release';
	const parentNodeId = source.compositions.getEntityId(parentNodeType, release.id);

	(release.credits ?? []).forEach(artist => {
		const patch = releaseCreditedArtistPatch(parentNodeId, artist);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	(release.extraartists ?? []).forEach(artist => {
		const patch = releaseCreditedArtistPatch(parentNodeId, artist);
		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	(release.tracklist?.flatMap((track) => (track.extraartists ?? []))?? []).forEach((artist, index) => {
		const patch = releaseCreditedArtistPatch(parentNodeId, artist, index);
		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return { nodes, links };
}
