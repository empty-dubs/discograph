import { dedupeById } from '../transformations';

import {
	getArtistRepresentation,
	getLabelRepresentation,
	getMasterMainReleaseRepresentation,
	getReleaseMasterRepresentation,
	getReleaseCreditedArtistRepresentation,
	getReleaseCompanyRepresentation,
	getTrackCreditedArtistRepresentation,
	getTrackRepresentation,
} from './representation';

import type {
	ArtistDocument,
	EntityDocument,
	EntityRepresentation,
	EntityType,
	LabelDocument,
	MasterDocument,
	NeighborGroup,
	ReleaseDocument,
} from '../types';

type RelatedEntityGroup = { id: NeighborGroup; title: string };

const RELATED_ENTITY_GROUPS: RelatedEntityGroup[] = [
	{ id: 'aliases', title: 'Aliases' },
	{ id: 'members', title: 'Members' },
	{ id: 'groups', title: 'Groups' },
	{ id: 'parent_label', title: 'Parent label' },
	{ id: 'sublabels', title: 'Sublabels' },
	{ id: 'main_release', title: 'Main release' },
	{ id: 'linked_master', title: 'Master' },
	{ id: 'artists', title: 'Artists' },
	{ id: 'labels', title: 'Labels' },
	{ id: 'credited_artists', title: 'Credited artists' },
	{ id: 'companies', title: 'Companies' }
];

export function getRelatedEntities(
	document: EntityDocument,
	entityType: EntityType,
	neighborGroup: NeighborGroup
): EntityRepresentation[] {
	switch (entityType) {
		case 'artist': {
			const artist = document as ArtistDocument;
			const aliases = artist.aliases ?? [];
			const members = artist.members ?? [];
			const groups = artist.groups ?? [];

			switch (neighborGroup) {
				case 'aliases':
					return dedupeById(aliases).map((alias) => getArtistRepresentation(alias, neighborGroup));
				case 'artists':
					return dedupeById(members.concat(groups)).map((artist) => getArtistRepresentation(artist));
				case 'members':
					return dedupeById(members).map((member) => getArtistRepresentation(member, neighborGroup));
				case 'groups':
					return dedupeById(groups).map((group) => getArtistRepresentation(group, neighborGroup));
				default:
					return [];
			}
		}
		case 'label': {
			const label = document as LabelDocument;
			const sublabels = label.sublabels ?? [];
			const parentLabel = label.parent_label;

			switch (neighborGroup) {
				case 'labels':
					return dedupeById(sublabels.concat(parentLabel ? [parentLabel] : [])).map((label) => getLabelRepresentation(label));
				case 'parent_label':
					return parentLabel ? [getLabelRepresentation(parentLabel, neighborGroup)] : [];
				case 'sublabels':
					return dedupeById(sublabels).map((sublabel) => getLabelRepresentation(sublabel, neighborGroup));
				default:
					return [];
			}
		}
		case 'master': {
			const master = document as MasterDocument;

			switch (neighborGroup) {
				case 'artists':
					const masterArtists = master.artists ?? [];

					return dedupeById(masterArtists).map((artist) => getArtistRepresentation(artist, neighborGroup));
				case 'main_release':
					return master.main_release ? [getMasterMainReleaseRepresentation(master)] : [];
				case 'tracks':
					const masterTracklist = master.tracklist ?? [];

					return masterTracklist.map((track, index) => getTrackRepresentation(master, track, index));
				default:
					return [];
			}
		}
		case 'release': {
			const release = document as ReleaseDocument;

			switch (neighborGroup) {
				case 'artists':
					const releaseArtists = release.artists ?? [];

					return dedupeById(releaseArtists).map((artist) => getArtistRepresentation(artist, neighborGroup));
				case 'companies':
					const releaseCompanies = release.companies ?? [];

					return dedupeById(releaseCompanies).map((company, index) => getReleaseCompanyRepresentation(company, index));
				case 'credited_artists':
					const releaseExtraArtists = release.extraartists ?? [];
					const releaseTrackArtists = release.tracklist?.flatMap((track) => (track.extraartists ?? []))?? [];

					const creditedArtistRepresentations = dedupeById(releaseExtraArtists).map((artist, index) => getReleaseCreditedArtistRepresentation(artist, index));
					const trackArtistRepresentations = dedupeById(releaseTrackArtists).map((artist, index) => getTrackCreditedArtistRepresentation(artist, index));

					return [...creditedArtistRepresentations, ...trackArtistRepresentations];
				case 'labels':
					const releaseLabels = release.labels ?? [];

					return dedupeById(releaseLabels).map((label) => getLabelRepresentation(label, neighborGroup));
				case 'linked_master':
					return release.master_id ? [getReleaseMasterRepresentation(release)] : [];
				case 'tracks':
					const releaseTracklist = release.tracklist ?? [];

					return releaseTracklist.map((track, index) => getTrackRepresentation(release, track, index));
				default:
					return [];
			}
		}
		default:
			return [];
	}
}

function hasRelatedEntities(
	document: EntityDocument,
	entityType: EntityType,
	neighborGroup: NeighborGroup
): boolean {
	const isMasterOrRelease = entityType === 'master' || entityType === 'release';

	switch (neighborGroup) {
		case 'artists':
			return isMasterOrRelease && (getRelatedEntities(document, entityType, 'artists')?.length ?? 0) > 0;
		case 'labels':
			return isMasterOrRelease && (getRelatedEntities(document, entityType, 'labels')?.length ?? 0) > 0;
		default:
			return (getRelatedEntities(document, entityType, neighborGroup)?.length ?? 0) > 0;;
	}
}

export function getRelatedEntityGroups(document: EntityDocument, entityType: EntityType): RelatedEntityGroup[] {
	return RELATED_ENTITY_GROUPS.filter((group) => hasRelatedEntities(document, entityType, group.id));
}
