import { getDiscogsApiUrl, getDiscogsWebsiteUrl, getEntityId, getYouTubeSearchUrl, stripDiscogsDisambiguation } from '../compositions';
import { BLOCKED_DISCOGS_IDS } from '../constants';
import { documentStore } from '../session';

import type {
	Artist,
	Entity,
	EntityDocument,
	IEntityRepresentation,
	EntityType,
	Label,
	MasterDocument,
	NeighborGroup,
    PagedRelease,
	Release,
	ReleaseDocument,
	ReleaseArtist,
	ReleaseCompany,
	ReleaseFormat,
	SearchResult,
	Track
} from '../types';

function isBlocked(entityType: EntityType, externalId: number): boolean {
	const blockedEntities = BLOCKED_DISCOGS_IDS[entityType];

	if (!blockedEntities || !externalId) return true;

	return blockedEntities.has(externalId);
}

export function getEntityName(payload: EntityDocument | SearchResult | Entity | undefined, entityType: EntityType): string {
	const defaultDisplayName = `Unknown ${entityType}`;

	if (!payload) return defaultDisplayName;

	if ('title' in payload) return payload.title?.trim() ?? defaultDisplayName;

	if ('name' in payload) return payload.name?.trim() ?? defaultDisplayName;

	return defaultDisplayName;
}

function getReleaseArtistName(release: PagedRelease | ReleaseDocument | MasterDocument, parentId?: string): string | undefined {
	if ('artist' in release) return release.artist?.trim();
	if ('artists' in release) return release.artists?.map((artist) => artist.name?.trim()).join(' / ');

	// for master versions, we need to get the artists from the master document
	const parentDocument = parentId ? documentStore.get(parentId) as MasterDocument : undefined;

	if (!parentDocument || !('artists' in parentDocument) || !parentDocument.artists) return undefined;

	return parentDocument.artists?.map((artist) => artist.name?.trim()).join(' / ');
}

export function getReleaseYear(release: Release): number | undefined {
	const year = 'year' in release
		? release.year
		: 'released' in release
			? Number(release.released)
			: undefined;

	return !year || year === 0 ? undefined : year;
}

function getYoutubeQuery(payload: EntityDocument | SearchResult | Entity, entityType: EntityType, parentId?: string, trackTitle?: string): string {
	const entityName = getEntityName(payload, entityType);

	if (entityType == 'artist' || entityType == 'label') return stripDiscogsDisambiguation(entityName);

	const artistName = getReleaseArtistName(payload as Release, parentId);
	const releaseYear = getReleaseYear(payload as Release)?.toString();

	return [
		stripDiscogsDisambiguation(artistName ?? ''),
		entityName,
		trackTitle,
		releaseYear
	].filter(Boolean).join(' ');
}

class EntityRepresentation implements IEntityRepresentation {
	externalId: number;
	isBlocked: boolean;
	name: string;
	payload: Entity | EntityDocument | SearchResult;
	type: EntityType;

	metadata?: string;
	neighborGroup?: NeighborGroup;
	relationshipLabel?: string;
	representationLabel?: string;
	youtubeQuery?: string;

	constructor(
		payload: EntityDocument | SearchResult | Entity,
		type: EntityType,
		childId?: number,
	) {
		this.externalId = childId ?? payload.id;
		this.name = getEntityName(payload, type);
		this.payload = payload;	
		this.type = type;

		this.isBlocked = isBlocked(type, this.externalId);
	}

	get id(): string {
		return getEntityId(this.type, this.externalId);
	}

	get label(): string {
		return this.representationLabel ?? this.name;
	}

	get discogsApiUrl(): string {
		return getDiscogsApiUrl(this.type, this.externalId);
	}

	get discogsWebsiteUrl(): string {
		return getDiscogsWebsiteUrl(this.type, this.externalId);
	}

	get youtubeSearchUrl(): string {
		if (!this.youtubeQuery) this.youtubeQuery = getYoutubeQuery(this.payload, this.type);

		return getYouTubeSearchUrl(this.youtubeQuery, this.type);
	}
}

export function getArtistRepresentation(artist: Artist, neighborGroup?: NeighborGroup): IEntityRepresentation {
	const entityType = 'artist';

	const representation = new EntityRepresentation(artist, entityType);

	if (artist.active === false) representation.metadata = 'Inactive';
	if (neighborGroup) representation.neighborGroup = neighborGroup;

	return representation;
}

export function getLabelRepresentation(label: Label, neighborGroup?: NeighborGroup): IEntityRepresentation {
	const entityType = 'label';

	const representation = new EntityRepresentation(label, entityType);

	if (neighborGroup) representation.neighborGroup = neighborGroup;

	return representation;
}

export function getReleaseCreditedArtistRepresentation(
	artist: ReleaseArtist
): IEntityRepresentation {
	const entityType = 'artist';
	const neighborGroup = 'credited_artists';
	const relationship = artist.role;

	const representation = new EntityRepresentation(artist, entityType);

	representation.neighborGroup = neighborGroup;

	if (relationship) {
		representation.metadata = relationship;
		representation.relationshipLabel = relationship;
	}

	return representation;
}

export function getTrackCreditedArtistRepresentation(
	artist: ReleaseArtist
): IEntityRepresentation {
	const entityType = 'artist';
	const neighborGroup = 'credited_artists';
	const relationship = 'credited on track';

	const representation = new EntityRepresentation(artist, entityType);

	representation.metadata = relationship;
	representation.neighborGroup = neighborGroup;
	representation.relationshipLabel = relationship;

	return representation;
}

export function getReleaseCompanyRepresentation(company: ReleaseCompany): IEntityRepresentation {
	const entityType = 'label';
	const neighborGroup = 'companies';
	const relationship = company.entity_type_name;

	const representation = new EntityRepresentation(company, entityType);

	representation.neighborGroup = neighborGroup;

	if (relationship) {
		representation.metadata = relationship;
		representation.relationshipLabel = relationship;
	}

	return representation;
}

function getReleaseRepresentationLabel(release: Release, parentId?: string): string {
	const artistName = getReleaseArtistName(release, parentId);
	const releaseTitle = getEntityName(release, 'release');

	const label = [artistName, releaseTitle];

	return label.filter(Boolean).join(' - ');
}

function getReleaseRepresentationMetadata(release: Release): string {
	const country = release.country?.trim();
	const releaseFormat = (release.format as string)?.trim();
	const releaseFormats = release.formats?.map((format: ReleaseFormat) => format.name?.trim()).join(', ');
	const releaseYear = getReleaseYear(release)?.toString();

	const metadata = [country, releaseFormat, releaseFormats, releaseYear];

	return metadata.filter(Boolean).join(' | ');
}

export function getMasterMainReleaseRepresentation(master: MasterDocument): IEntityRepresentation {
	const entityType = 'release';
	const label = getReleaseRepresentationLabel(master);
	const metadata = getReleaseRepresentationMetadata(master);
	const neighborGroup = 'main_release';
	const releaseId = master.main_release ?? 0;

	const representation = new EntityRepresentation(master, entityType, releaseId);

	representation.neighborGroup = neighborGroup;

	if (metadata) representation.metadata = metadata;
	if (label) representation.representationLabel = label;

	return representation;
}

export function getReleaseMasterRepresentation(release: ReleaseDocument): IEntityRepresentation {
	const entityType = 'master';
	const label = getReleaseRepresentationLabel(release);
	const masterId = release.master_id ?? 0;
	const metadata = getReleaseRepresentationMetadata(release);
	const neighborGroup = 'linked_master';

	const representation = new EntityRepresentation(release, entityType, masterId);

	representation.neighborGroup = neighborGroup;

	if (metadata) representation.metadata = metadata;
	if (label) representation.representationLabel = label;

	return representation;
}

export function getReleaseRepresentation(release: PagedRelease, parentId?: string): IEntityRepresentation {
	const entityType = 'type' in release && release.type === 'master' ? 'master' : 'release';
	const label = getReleaseRepresentationLabel(release, parentId);
	const metadata = getReleaseRepresentationMetadata(release);
	const relationship = ('role' in release) && (release.role?.toLowerCase() !== 'main') ? release.role?.toLowerCase() : undefined;

	const representation = new EntityRepresentation(release, entityType);

	representation.youtubeQuery = getYoutubeQuery(release, entityType, parentId);

	if (metadata) representation.metadata = metadata;
	if (relationship) representation.relationshipLabel = relationship;
	if (label) representation.representationLabel = label;

	return representation;
}

export function getTrackRepresentation(
	release: ReleaseDocument | MasterDocument,
	track: Track
): IEntityRepresentation {
	const entityType = 'release';
	const label = `${track.position ? `${track.position}. ` : ''}${track.title ?? 'Untitled track'}`;
	const metadata = track.duration;

	const representation = new EntityRepresentation(release, entityType);

	representation.representationLabel = label;
	representation.youtubeQuery = getYoutubeQuery(release, entityType, undefined, track.title);

	if (metadata) representation.metadata = metadata;

	return representation;
}

export function getSearchResultRepresentation(result: SearchResult): IEntityRepresentation {
	const entityType = result.type;
	const metadata = result.year;

	const representation = new EntityRepresentation(result, entityType);

	if (metadata) representation.metadata = metadata;

	return representation;
}

export function getEntityRepresentation(entity: Entity, entityType: EntityType): IEntityRepresentation {
	return new EntityRepresentation(entity, entityType);
}
