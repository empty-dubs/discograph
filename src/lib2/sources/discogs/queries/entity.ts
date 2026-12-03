import { getDiscogsWebsiteUrl, getEntityId } from '../compositions';
import { fetchEntityDocument, isBlocked } from '../fetch';
import { presentation } from '../presentation';
import { getArtistNavigationPayload } from './related-entities';
import { documentStore } from '../stores/documents.svelte';

import type {
	Artist,
	EntityDocument,
	EntityInformation,
	EntityType,
	ExternalUrl,
	Label,
	Master,
	Release,
    ReleaseFormat,
	SearchResult
} from '../types';

export async function getEntityDocument(
	entityType: EntityType,
	entityExternalId: number,
	beforeFetch?: () => Promise<void>
): Promise<EntityDocument | undefined> {
	if (isBlocked(entityType, entityExternalId)) return;

	const entityId = getEntityId(entityType, entityExternalId);

	let document = documentStore.get(entityId);

	if (!document) {
		await beforeFetch?.();
		await fetchEntityDocument(entityType, entityExternalId);

		document = documentStore.get(entityId);
	}

	return document;
}

export async function getMainReleaseDocument(master: EntityDocument): Promise<EntityDocument | undefined> {
	const mainReleaseId = (master as Master).main_release;

	if (!mainReleaseId) {
		throw new Error('This master has no main release');
	}

	return await getEntityDocument('release', mainReleaseId);
}

export async function getLinkedMasterDocument(release: EntityDocument): Promise<EntityDocument | undefined> {
	const masterId = (release as Release).master_id;

	if (!masterId) {
		throw new Error('This release has no linked master');
	}

	return await getEntityDocument('master', masterId);
}


export function getEntityDisplayName(payload: EntityDocument | SearchResult| undefined, entityType: EntityType): string {
	const defaultDisplayName = `Unknown ${entityType}`;

	if (!payload) return defaultDisplayName;

	if ('title' in payload) return payload.title ?? defaultDisplayName;

	if ('name' in payload) return payload.name ?? defaultDisplayName;

	return defaultDisplayName;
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

	const document = await getEntityDocument(entityType, externalId);

	return getEntityDisplayName(document, entityType);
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

function getCommonFields(
	entityType: EntityType,
	externalId: number,
	displayName: string
): Pick<
	EntityInformation,
	'entityType' | 'externalId' | 'displayName' | 'typeLabel' | 'discogsUrl'
> {
	return {
		entityType,
		externalId,
		displayName,
		typeLabel: presentation.entities[entityType]?.label ?? entityType,
		discogsUrl: getDiscogsWebsiteUrl(entityType, externalId),
	};
}

function getArtistInformation(artist: Artist): EntityInformation {
	return {
		...getCommonFields(
			'artist',
			artist.id,
			getEntityDisplayName(artist, 'artist')
		),
		profile: artist.profile,
		urls: artist.urls?.map(normalizeExternalUrl).filter(Boolean) as ExternalUrl[],
		realname: artist.realname,
		namevariations: artist.namevariations
	};
}

function getLabelInformation(label: Label): EntityInformation {
	return {
		...getCommonFields(
			'label',
			label.id,
			getEntityDisplayName(label, 'label')
		),
		profile: label.profile,
		urls: label.urls?.map(normalizeExternalUrl).filter(Boolean) as ExternalUrl[],
	};
}

function getMasterInformation(master: Master): EntityInformation {
	const primaryArtist = master.artists?.[0] as Artist;

	const navigationKey = getEntityId('artist', primaryArtist.id);

	return {
		...getCommonFields(
			'master',
			master.id,
			getEntityDisplayName(master, 'master')
		),
		primaryArtist: getArtistNavigationPayload(primaryArtist, navigationKey),
		year: master.year,
		genres: master.genres,
		styles: master.styles,
		tracklist: master.tracklist?.map((track) => ({
			position: track.position,
			title: track.title,
			duration: track.duration
		}))
	};
}

function getReleaseInformation(release: Release): EntityInformation {
	const released = release.released ?? release.released_formatted;
	const primaryArtist = release.artists?.[0] as Artist;

	const navigationKey = getEntityId('artist', primaryArtist.id);

	return {
		...getCommonFields(
			'release',
			release.id,
			getEntityDisplayName(release, 'release')
		),
		primaryArtist: getArtistNavigationPayload(primaryArtist, navigationKey),
		year: release.year,
		released,
		country: release.country,
		format: getReleaseFormats(release.formats),
		genres: release.genres,
		styles: release.styles,
		notes: release.notes,
		tracklist: release.tracklist?.map((track) => ({
			position: track.position,
			title: track.title,
			duration: track.duration
		}))
	};
}

export function getEntityInformation(
	document: EntityDocument,
	entityType: EntityType
): EntityInformation {
	switch (entityType) {
		case 'artist':
			return getArtistInformation(document as Artist);
		case 'label':
			return getLabelInformation(document as Label);
		case 'master':
			return getMasterInformation(document as Master);
		case 'release':
			return getReleaseInformation(document as Release);
	}
}
