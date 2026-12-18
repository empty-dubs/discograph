import { getDiscogsApiUrl, getDiscogsWebsiteUrl, getEntityId, getYouTubeSearchUrl } from '../compositions';
import { documentStore } from '../session';

import type {
	Artist,
	EntityRepresentation,
	Label,
	MasterDocument,
	NeighborGroup,
    PagedRelease,
	Release,
	ReleaseDocument,
	ReleaseArtist,
	ReleaseCompany,
	Track
} from '../types';

export function getArtistRepresentation(artist: Artist, neighborGroup?: NeighborGroup): EntityRepresentation {
	const entityType = 'artist';
	const suffix = (artist.active === false) ? ' (inactive)' : '';

	return {
		key: String(artist.id),
		entityType,
		externalId: artist.id,
		entityName: artist.name,
		label: `${artist.name}${suffix}`,
		neighborGroup,
		urls: {
			discogsWebsiteUrl: getDiscogsWebsiteUrl(entityType, artist.id),
			discogsApiUrl: getDiscogsApiUrl(entityType, artist.id),
			youtubeSearchUrl: getYouTubeSearchUrl({ query: artist.name, entityType }),
		},
	};
}

export function getLabelRepresentation(label: Label, neighborGroup?: NeighborGroup): EntityRepresentation {
	const entityType = 'label';
	const suffix = label.catno ? ` (${label.catno})` : '';

	return {
		key: `${label.id}${suffix}`,
		entityType,
		externalId: label.id,
		entityName: label.name,
		label: `${label.name}${suffix}`,
		neighborGroup,
		urls: {
			discogsWebsiteUrl: getDiscogsWebsiteUrl(entityType, label.id),
			discogsApiUrl: getDiscogsApiUrl(entityType, label.id),
			youtubeSearchUrl: getYouTubeSearchUrl({ query: label.name, entityType }),
		},
	};
}

export function getReleaseCreditedArtistRepresentation(
	artist: ReleaseArtist,
	index: number
): EntityRepresentation {
	const entityType = 'artist';
	const key = `${artist.id}-release-${index}`;
	const label = artist.role
		? `${artist.name} — ${artist.role}`
		: artist.name;

	return {
		key,
		entityType,
		externalId: artist.id,
		entityName: artist.name,
		label,
		neighborGroup: 'credited_artists',
		relationshipLabel: artist.role,
		urls: {
			discogsWebsiteUrl: getDiscogsWebsiteUrl(entityType, artist.id),
			discogsApiUrl: getDiscogsApiUrl(entityType, artist.id),
			youtubeSearchUrl: getYouTubeSearchUrl({ query: artist.name, entityType }),
		},
	};
}

export function getTrackCreditedArtistRepresentation(
	artist: ReleaseArtist,
	index: number
): EntityRepresentation {
	const entityType = 'artist';
	const key = `${artist.id}-track-${index}`;
	const label = `${artist.name} — Credited on track`;

	return {
		key,
		entityType,
		externalId: artist.id,
		entityName: artist.name,
		label,
		neighborGroup: 'credited_artists',
		relationshipLabel: 'credited on track',
		urls: {
			discogsWebsiteUrl: getDiscogsWebsiteUrl(entityType, artist.id),
			discogsApiUrl: getDiscogsApiUrl(entityType, artist.id),
			youtubeSearchUrl: getYouTubeSearchUrl({ query: artist.name, entityType }),
		},
	};
}

export function getReleaseCompanyRepresentation(company: ReleaseCompany, index: number): EntityRepresentation {
	const catno = company.catno == null || company.catno === '' || company.catno === 'none' ? '' : company.catno;
	const entityType = 'label';
	const key = `${company.id}-${company.entity_type_name ?? ''}-${index}`;
	const label = company.entity_type_name && catno
		? `${company.name} (${catno}) — ${company.entity_type_name}`
		: company.entity_type_name
		? `${company.name} — ${company.entity_type_name}`
		: company.catno
		? `${company.name} (${catno})`
		: company.name;

	return {
		key,
		entityType,
		externalId: company.id,
		entityName: company.name,
		label,
		neighborGroup: 'companies',
		relationshipLabel: company.entity_type_name,
		urls: {
			discogsWebsiteUrl: getDiscogsWebsiteUrl(entityType, company.id),
			discogsApiUrl: getDiscogsApiUrl(entityType, company.id),
			youtubeSearchUrl: getYouTubeSearchUrl({ query: company.name, entityType }),
		},
	};
}

function getReleaseArtistName(release: PagedRelease | ReleaseDocument | MasterDocument, parentId?: string): string | undefined {
	if ('artist' in release) return release.artist;
	if ('artists' in release) return release.artists?.map((artist) => artist.name).join(' / ');

	// for master versions, we need to get the artists from the master document
	const parentDocument = parentId ? documentStore.get(parentId) as MasterDocument : undefined;

	if (!parentDocument || !('artists' in parentDocument) || !parentDocument.artists) return undefined;

	return parentDocument.artists?.map((artist) => artist.name).join(' / ');
}

export function getReleaseTitle(release: Release): string {
	return release.title.trim() ?? 'Unknown release';
}

export function getReleaseYear(release: Release): number | undefined {
	const year = 'year' in release
		? release.year
		: 'released' in release
			? Number(release.released)
			: undefined;

	return !year || year === 0 ? undefined : year;
}

function getReleaseRepresentationLabel(release: Release, artistName?: string): string {
	const releaseCountry = release.country?.trim();
	const releaseFormat = (release.format as string)?.trim()
	const releaseTitle = getReleaseTitle(release);
	const releaseYear = getReleaseYear(release);
	
	return `${artistName ? `${artistName} - ` : ''}${releaseTitle}${releaseCountry ? ` (${releaseCountry})` : ''}${releaseFormat ? ` (${releaseFormat})` : ''}${releaseYear ? ` (${releaseYear})` : ''}`;
}

export function getMasterMainReleaseRepresentation(master: MasterDocument): EntityRepresentation {
	const entityType = 'release';
	const releaseArtistName = getReleaseArtistName(master);
	const releaseId = master.main_release ?? 0;
	const releaseTitle = getReleaseTitle(master);

	const representationLabel = getReleaseRepresentationLabel(master, releaseArtistName);

	return {
		key: `main-release-${releaseId}`,
		entityType,
		externalId: releaseId,
		entityName: releaseTitle,
		label: representationLabel,
		neighborGroup: 'main_release',
		urls: {
			discogsWebsiteUrl: getDiscogsWebsiteUrl(entityType, releaseId),
			discogsApiUrl: getDiscogsApiUrl(entityType, releaseId),
			youtubeSearchUrl: getYouTubeSearchUrl({
				query: releaseTitle,
				entityType,
				artist: releaseArtistName,
				year: master.year,
			}),
		},
	};
}

export function getReleaseMasterRepresentation(release: ReleaseDocument): EntityRepresentation {
	const entityType = 'master';
	const masterArtistName = getReleaseArtistName(release);
	const masterId = release.master_id ?? 0;
	const masterTitle = getReleaseTitle(release);

	const representationLabel = getReleaseRepresentationLabel(release, masterArtistName);

	return {
		key: `linked-master-${masterId}`,
		entityType,
		externalId: masterId,
		entityName: masterTitle,
		label: representationLabel,
		neighborGroup: 'linked_master',
		urls: {
			discogsWebsiteUrl: getDiscogsWebsiteUrl(entityType, masterId),
			discogsApiUrl: getDiscogsApiUrl(entityType, masterId),
			youtubeSearchUrl: getYouTubeSearchUrl({
				query: masterTitle,
				entityType,
				artist: masterArtistName,
				year: release.year,
			}),
		},
	};
}

export function getReleaseRepresentation(id: string, release: PagedRelease): EntityRepresentation {
	const entityType = 'type' in release && release.type === 'master' ? 'master' : 'release';
	const releaseArtistName = getReleaseArtistName(release, id);
	const releaseTitle = getReleaseTitle(release);
	const releaseYear = getReleaseYear(release);

	const representationKey = getEntityId(entityType, release.id);
	const representationLabel = getReleaseRepresentationLabel(release, releaseArtistName);

	return {
		key: representationKey,
		entityType,
		externalId: release.id,
		entityName: releaseTitle,
		label: representationLabel,
		urls: {
			discogsWebsiteUrl: getDiscogsWebsiteUrl(entityType, release.id),
			discogsApiUrl: getDiscogsApiUrl(entityType, release.id),
			youtubeSearchUrl: getYouTubeSearchUrl({
				query: releaseTitle,
				entityType,
				artist: releaseArtistName,
				year: releaseYear,
			}),
		},
	};
}

export function getTrackRepresentation(
	release: ReleaseDocument | MasterDocument,
	track: Track,
	index: number
): EntityRepresentation {
	const entityType = 'release';
	const trackTitle = track.title ?? 'Untitled track';
	const representationLabel = `${track.position ? `${track.position}. ` : ''}${trackTitle}${track.duration ? ` (${track.duration})` : ''}`;
	const releaseArtistName = getReleaseArtistName(release);
	const releaseTitle = getReleaseTitle(release);
	const releaseYear = getReleaseYear(release);

	return {
		key: track.position,
		entityType,
		externalId: index,
		entityName: trackTitle,
		label: representationLabel,
		urls: {
			youtubeSearchUrl: track.position 
				? getYouTubeSearchUrl({
					query: `${releaseTitle.trim()} ${trackTitle.trim()}`,
					entityType,
					artist: releaseArtistName,
					year: releaseYear,
				})
				: undefined,
		}
	};
}
