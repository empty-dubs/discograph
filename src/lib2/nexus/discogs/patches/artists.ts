import { plugin as source } from '../../../plugins/discogs';

import { entityNeighborPatch } from './entity';

import type { Artist, EntityType, Master, RelationshipType, Release } from '../../../plugins/discogs';
import type { GraphLink, GraphNode, GraphPatch } from '../../../graph/types';

export function artistBatchPatch(artist: Artist): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const nodeType: EntityType = 'artist';
	const linkType: RelationshipType = 'member_of';
	const parentNodeId = source.compositions.getEntityId(nodeType, artist.id);

	for (const member of artist.members ?? []) {
		const patch = entityNeighborPatch(parentNodeId, member.id, member.name, nodeType, linkType, false);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	}

	for (const group of artist.groups ?? []) {
		const patch = entityNeighborPatch(parentNodeId, group.id, group.name, nodeType, linkType, true);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	}

	return { nodes, links };
}

export function artistAliasBatchPatch(artist: Artist): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const nodeType: EntityType = 'artist';
	const linkType: RelationshipType = 'alias_of';
		const parentNodeId = source.compositions.getEntityId(nodeType, artist.id);

	for (const alias of artist.aliases ?? []) {
		const patch = entityNeighborPatch(parentNodeId, alias.id, alias.name, nodeType, linkType, false);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	}

	return { nodes, links };
}

export function masterArtistBatchPatch(master: Master): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const parentNodeType: EntityType = 'master';
	const nodeType: EntityType = 'artist';
	const linkType: RelationshipType = 'released';
	const parentNodeId = source.compositions.getEntityId(parentNodeType, master.id);

	for (const artist of master.artists ?? []) {
		const patch = entityNeighborPatch(parentNodeId, artist.id, artist.name, nodeType, linkType, false);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	}

	return { nodes, links };
}

export function releaseArtistBatchPatch(release: Release): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const parentNodeType: EntityType = 'release';
	const nodeType: EntityType = 'artist';
	const linkType: RelationshipType = 'released';
	const parentNodeId = source.compositions.getEntityId(parentNodeType, release.id);

	for (const artist of release.artists ?? []) {
		const patch = entityNeighborPatch(parentNodeId, artist.id, artist.name, nodeType, linkType, false);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	}

	return { nodes, links };
}

export function releaseCreditedArtistBatchPatch(release: Release): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const parentNodeType: EntityType = 'release';
	const nodeType: EntityType = 'artist';
	const linkType: RelationshipType = 'credited_on';
	const parentNodeId = source.compositions.getEntityId(parentNodeType, release.id);

	for (const artist of release.credits ?? []) {
		if (artist.id === undefined) continue;

		const patch = entityNeighborPatch(
			parentNodeId,
			artist.id,
			artist.name,
			nodeType,
			linkType,
			false,
			artist.role?.toLowerCase()
		);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	}

	for (const artist of release.extraartists ?? []) {
		if (artist.id === undefined) continue;

		const patch = entityNeighborPatch(
			parentNodeId,
			artist.id,
			artist.name,
			nodeType,
			linkType,
			false,
			artist.role?.toLowerCase()
		);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	}

	for (const track of release.tracklist ?? []) {
		for (const artist of track.extraartists ?? []) {
			if (artist.id === undefined) continue;

			const patch = entityNeighborPatch(
				parentNodeId,
				artist.id,
				artist.name,
				nodeType,
				linkType,
				false,
				'track appearance'
			);
	
			nodes.push(...patch.nodes);
			links.push(...patch.links);
		}
	}

	return { nodes, links };
}
