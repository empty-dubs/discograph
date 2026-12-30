import { fetchEntityDocument } from '../fetch';
import { getArtistRepresentation, getEntityName, getEntityRepresentation } from './representation';
import { documentStore } from '../session';

import type {
	ArtistDocument,
	EntityDocument,
	EntityType,
	ExternalUrl,
	IEntityRepresentation,
	IEntityInformation,
	LabelDocument,
	MasterDocument,
	ReleaseDocument,
	ReleaseArtist,
    ReleaseFormat,
	Track
} from '../types';

export async function getEntityDocument(
	representation: IEntityRepresentation,
	beforeFetch?: () => Promise<void>
): Promise<EntityDocument | undefined> {
	if (representation.isBlocked) return;

	const entityId = representation.id;

	let document = documentStore.get(entityId);

	if (!document) {
		await beforeFetch?.();
		await fetchEntityDocument(entityId, representation);

		document = documentStore.get(entityId);
	}

	return document;
}

// match patterns like URLs
// useful for cases like https://api.discogs.com/artists/191663
const URL_PATTERN = /(?:https?:\/\/[^\s]+|www\.[^\s]+)/i;

// match patterns like www.
const WWW_PATTERN = /^www\./i;

export function normalizeExternalUrl(url: string): ExternalUrl | undefined {
	if (!url) return;

	const match = url.trim().match(URL_PATTERN);

	if (!match) return;

	try {
		// normalize URL to HTTPS
		const matchedUrl = match[0].replace('http://', 'https://');

		return {
			href: WWW_PATTERN.test(matchedUrl) ? `https://${matchedUrl}` : matchedUrl,
			label: new URL(matchedUrl).hostname.replace(WWW_PATTERN, '')
		}
	} catch {
		return;
	}
}

const PREFIX_TO_ENTITY_TYPE: Record<string, EntityType> = {
	a: 'artist',
	l: 'label',
	m: 'master',
	r: 'release'
};

async function getReferenceEntityName(prefix: string, id: string): Promise<string> {
	const entityType = PREFIX_TO_ENTITY_TYPE[prefix];
	const externalId = parseInt(id);

	if (!entityType || !Number.isFinite(externalId)) return 'Unknown Entity';

	const representation = getEntityRepresentation({id: externalId}, entityType);

	const document = await getEntityDocument(representation);

	return getEntityName(document, entityType);
}

// maximum number of passes when normalizing profile text
const NESTING_DEPTH = 4;

// match patterns like [a1234567890] or [a=1234567890]
const PREFIX_ID_PATTERN = /\[(a|l|r|m)=*(\d+)\]/gi;

// match patterns like [a=Paul McCartney]
const NAMED_LINK_PATTERN = /\[(a|l|r|m)=([^\]]+)\]/gi;

// match patterns like [url=https://www.discogs.com/release/1234567890]Release Title[/url]
// useful for cases like https://api.discogs.com/artists/34278
const URL_TAG_PATTERN = /\[url=[^\]]+\]([^\[]*?)\[\/url\]/gi;

// match patterns like [b]Bold Text[/b]
const PAIRED_TAG_PATTERN = /\[(?:b|i|s|u)\]([\s\S]*?)\[\/(?:b|i|s|u)\]/gi;

// match patterns of extended whitespace
const MULTIPLE_SPACE_PATTERN = /[^\S\n]{2,}/g;

// match patterns like [ \t]+\n
const TRAILING_SPACE_TAB_NEWLINE_PATTERN = /[ \t]+\n/g;

export async function normalizeProfileText(text: string): Promise<string> {
	// strip paired tags used for boldface, italic, underline, and strikethrough
	// repeat up to nesting depth
	for (let depth = 0; depth < NESTING_DEPTH; depth += 1) {
		const innerText = text.replace(PAIRED_TAG_PATTERN, '$1');

		if (innerText === text) break;

		text = innerText;
	}

	// replace references like [a|l|m|r=123] with the entity name

	// extract entity references from text
	const entityReferenceMatchGroups = [...text.matchAll(PREFIX_ID_PATTERN)].map((match) => ({
		reference: match[0],
		prefix: match[1],
		id: match[2]
	}));

	// define map to store resolved reference entity names
	const referenceEntityNames = new Map<string, string>();

	// resolve entity names for each match group
	await Promise.all(
		entityReferenceMatchGroups.map(async (matchGroup) => {
			referenceEntityNames.set(matchGroup.reference, await getReferenceEntityName(matchGroup.prefix, matchGroup.id));
		})
	);

	// replace matched entity identifiers with resolved entity names
	for (const [reference, entityName] of referenceEntityNames) {
		text = text.replaceAll(reference, entityName);
	}

	text = text.replace(NAMED_LINK_PATTERN, '$2');
	text = text.replace(URL_TAG_PATTERN, '$1');
	text = text.replace(MULTIPLE_SPACE_PATTERN, ' ');
	text = text.replace(TRAILING_SPACE_TAB_NEWLINE_PATTERN, '\n');

	return text.trim();
}

function getReleaseFormats(formats?: ReleaseFormat[]): string | undefined {
	if (!formats?.length) return;

	return formats
		.map((format) => {
			// join non-empty format descriptions, separated by comma
			// the Boolean filter is used to remove undefined and null values
			const descriptions = format.descriptions?.filter(Boolean).join(', ');

			return descriptions ? `${format.name} (${descriptions})` : format.name;
		})
		.join(', ');
}

class EntityInformation implements IEntityInformation {
	document: EntityDocument;

	country?: string;
	format?: string;
	genres?: string[];
	nameVariations?: string[];
	notes?: string;
	primaryArtist?: IEntityRepresentation;
	profile?: string;
	released?: string;
	realName?: string;
	styles?: string[];
	trackList?: Track[];
	websites?: ExternalUrl[];
	year?: number;

	constructor(document: EntityDocument) {
		this.document = document;
	}
}
function getArtistInformation(artist: ArtistDocument): IEntityInformation {
	const info = new EntityInformation(artist);

	info.nameVariations = artist.namevariations ?? [];
	info.profile = artist.profile;
	info.realName = artist.realname ?? undefined;
	info.websites = artist.urls?.map(normalizeExternalUrl).filter(Boolean) as ExternalUrl[];

	return info;
}

function getLabelInformation(label: LabelDocument): IEntityInformation {
	const info = new EntityInformation(label);

	info.profile = label.profile;
	info.websites = label.urls?.map(normalizeExternalUrl).filter(Boolean) as ExternalUrl[];

	return info;
}

function getMasterInformation(master: MasterDocument): IEntityInformation {
	const info = new EntityInformation(master);

	const primaryArtist = master.artists?.[0] as ReleaseArtist;

	info.genres = master.genres;
	info.primaryArtist = getArtistRepresentation(primaryArtist, 'artists');
	info.styles = master.styles;
	info.trackList = master.tracklist?.map((track) => ({
		position: track.position,
		title: track.title,
		duration: track.duration
	}));
	info.year = master.year;

	return info;
}

function getReleaseInformation(release: ReleaseDocument): IEntityInformation {
	const info = new EntityInformation(release);

	const primaryArtist = release.artists?.[0] as ReleaseArtist;

	info.country = release.country;
	info.format = getReleaseFormats(release.formats);
	info.genres = release.genres;
	info.notes = release.notes;
	info.primaryArtist = getArtistRepresentation(primaryArtist, 'artists');
	info.released = release.released_formatted ?? release.released;
	info.styles = release.styles;
	info.trackList = release.tracklist?.map((track) => ({
		position: track.position,
		title: track.title,
		duration: track.duration
	}));
	info.year = release.year;

	return info;
}

export function getEntityInformation(
	document: EntityDocument,
	entityType: EntityType
): IEntityInformation {
	switch (entityType) {
		case 'artist':
			return getArtistInformation(document as ArtistDocument);
		case 'label':
			return getLabelInformation(document as LabelDocument);
		case 'master':
			return getMasterInformation(document as MasterDocument);
		case 'release':
			return getReleaseInformation(document as ReleaseDocument);
	}
}
