import { plugin as source } from '../../../plugins/discogs';

import { linkNodePatch } from './graph';

import type {
	ArtistDocument,
	EntityType,
	IEntityRepresentation,
	MasterDocument,
	RelationshipType,
	ReleaseDocument,
} from '../../../plugins/discogs';
import type { GraphLink, GraphNode, GraphPatch } from '../../../graph/types';

export function artistAliasPatch(artistId: string, alias: IEntityRepresentation): GraphPatch {
	const linkType: RelationshipType = 'alias_of';

	return linkNodePatch(artistId, alias, linkType, false);
}

export function artistGroupPatch(artistId: string, group: IEntityRepresentation): GraphPatch {
	const linkType: RelationshipType = 'member_of';

	return linkNodePatch(artistId, group, linkType, true);
}

export function artistMemberPatch(artistId: string, member: IEntityRepresentation): GraphPatch {
	const linkType: RelationshipType = 'member_of';

	return linkNodePatch(artistId, member, linkType, false);
}

export function masterArtistPatch(masterId: string, artist: IEntityRepresentation): GraphPatch {
	const linkType: RelationshipType = 'released';

	return linkNodePatch(masterId, artist, linkType, false);
}

export function releaseArtistPatch(releaseId: string, artist: IEntityRepresentation): GraphPatch {
	const linkType: RelationshipType = 'released';

	return linkNodePatch(releaseId, artist, linkType, false);
}

export function releaseCreditedArtistPatch(releaseId: string, artist: IEntityRepresentation): GraphPatch {
	const linkType: RelationshipType = 'credited_on';

	return linkNodePatch(releaseId, artist, linkType, false);
}

export function artistBatchPatch(artist: ArtistDocument): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const nodeType: EntityType = 'artist';
	const parentNodeId = source.compositions.getEntityId(nodeType, artist.id);

	source.queries.getRelatedEntities(artist, 'artist', 'members').forEach(member => {
		const patch = artistMemberPatch(parentNodeId, member);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	source.queries.getRelatedEntities(artist, 'artist', 'groups').forEach(group => {
		const patch = artistGroupPatch(parentNodeId, group);

		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});
	return { nodes, links };
}

export function artistAliasBatchPatch(artist: ArtistDocument): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const nodeType: EntityType = 'artist';
	const parentNodeId = source.compositions.getEntityId(nodeType, artist.id);

	source.queries.getRelatedEntities(artist, 'artist', 'aliases').forEach(alias => {
		const patch = artistAliasPatch(parentNodeId, alias);
		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return { nodes, links };
}

export function masterArtistBatchPatch(master: MasterDocument): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const parentNodeType: EntityType = 'master';
	const parentNodeId = source.compositions.getEntityId(parentNodeType, master.id);

	source.queries.getRelatedEntities(master, 'master', 'artists').forEach(artist => {
		const patch = masterArtistPatch(parentNodeId, artist);
		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return { nodes, links };
}

export function masterCreditedArtistBatchPatch(master: MasterDocument): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const parentNodeType: EntityType = 'master';
	const parentNodeId = source.compositions.getEntityId(parentNodeType, master.id);

	source.queries.getRelatedEntities(master, 'master', 'credited_artists').forEach(artist => {
		const patch = releaseCreditedArtistPatch(parentNodeId, artist);
		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return { nodes, links };
}

export function releaseArtistBatchPatch(release: ReleaseDocument): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const parentNodeType: EntityType = 'release';
	const parentNodeId = source.compositions.getEntityId(parentNodeType, release.id);

	source.queries.getRelatedEntities(release, 'release', 'artists').forEach(artist => {
		const patch = releaseArtistPatch(parentNodeId, artist);
		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return { nodes, links };
}

export function releaseCreditedArtistBatchPatch(release: ReleaseDocument): GraphPatch {
	const nodes: GraphNode[] = [];
	const links: GraphLink[] = [];
	const parentNodeType: EntityType = 'release';
	const parentNodeId = source.compositions.getEntityId(parentNodeType, release.id);

	source.queries.getRelatedEntities(release, 'release', 'credited_artists').forEach(artist => {
		const patch = releaseCreditedArtistPatch(parentNodeId, artist);
		nodes.push(...patch.nodes);
		links.push(...patch.links);
	});

	return { nodes, links };
}
