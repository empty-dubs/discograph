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
	EntityType,
	IEntityRepresentation,
	LabelDocument,
	MasterDocument,
	NeighborGroup,
	ReleaseArtist,
	ReleaseCompany,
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

function dedupeReleaseArtists(artists: ReleaseArtist[]): ReleaseArtist[] {
	const artistMap = new Map<number, {
		artist: ReleaseArtist;
		names: string[];
		roles: string[];
	}>();
	
	for (const artist of artists) {
		const artistName = artist.name ?? '';
		const artistRole = artist.role ?? '';

		let existingArtist = artistMap.get(artist.id);

		if (existingArtist) {
			if (!existingArtist.names.includes(artistName)) {
				existingArtist.names.push(artistName);
			}
			if (!existingArtist.roles.includes(artistRole)) {
				existingArtist.roles.push(artistRole);
			}
		} else {
			artistMap.set(artist.id, {
				artist,
				names: [artistName],
				roles: [artistRole]
			});
		}
	}

	return Array.from(artistMap.values()).map((artist) => {
		return {
			...artist.artist,
			name: artist.names.join(' | '),
			role: artist.roles.join(' | '),
		};
	});
}

function dedupeReleaseCompanies(companies: ReleaseCompany[]): ReleaseCompany[] {
	const companyMap = new Map<number, {
		company: ReleaseCompany;
		entity_type_names: string[];
	}>();
	
	for (const company of companies) {
		const companyEntityTypeName = company.entity_type_name ?? '';

		let existingCompany = companyMap.get(company.id);

		if (existingCompany && !existingCompany.entity_type_names.includes(companyEntityTypeName)) {
			existingCompany.entity_type_names.push(companyEntityTypeName);
		} else {
			companyMap.set(company.id, {
				company,
				entity_type_names: [companyEntityTypeName]
			});
		}
	}

	return Array.from(companyMap.values()).map((company) => {
		return {
			...company.company,
			entity_type_name: company.entity_type_names.join(' | '),
		};
	});
}

export function getRelatedEntities(
	document: EntityDocument,
	entityType: EntityType,
	neighborGroup: NeighborGroup
): IEntityRepresentation[] {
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
				case 'credited_artists':
					const masterTrackArtists = dedupeReleaseArtists(master.tracklist?.flatMap((track) => (track.extraartists ?? []))?? []);

					return dedupeById(masterTrackArtists).map((artist) => getTrackCreditedArtistRepresentation(artist));
				case 'main_release':
					return master.main_release ? [getMasterMainReleaseRepresentation(master)] : [];
				case 'tracks':
					const masterTracklist = master.tracklist ?? [];

					return masterTracklist.map((track) => getTrackRepresentation(master, track));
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
					const releaseCompanies = dedupeReleaseCompanies(release.companies ?? []);

					return dedupeById(releaseCompanies).map((company) => getReleaseCompanyRepresentation(company));
				case 'credited_artists':
					const releaseExtraArtists = dedupeReleaseArtists(release.extraartists ?? []);
					const releaseTrackArtists = dedupeReleaseArtists(release.tracklist?.flatMap((track) => (track.extraartists ?? []))?? []);

					const creditedArtistRepresentations = dedupeById(releaseExtraArtists).map((artist) => getReleaseCreditedArtistRepresentation(artist));
					const trackArtistRepresentations = dedupeById(releaseTrackArtists).map((artist) => getTrackCreditedArtistRepresentation(artist));

					return [...creditedArtistRepresentations, ...trackArtistRepresentations];
				case 'labels':
					const releaseLabels = release.labels ?? [];

					return dedupeById(releaseLabels).map((label) => getLabelRepresentation(label, neighborGroup));
				case 'linked_master':
					return release.master_id ? [getReleaseMasterRepresentation(release)] : [];
				case 'tracks':
					const releaseTracklist = release.tracklist ?? [];

					return releaseTracklist.map((track) => getTrackRepresentation(release, track));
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
