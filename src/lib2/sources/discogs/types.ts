// entities and relationships
export type EntityType = 'artist' | 'label' | 'master' | 'release';

export type RelationshipType =
	| 'alias_of'
	| 'company_on'
	| 'credited_on'
	| 'member_of'
	| 'on_label'
	| 'released'
	| 'sublabel_of'
	| 'version_of';

export type NeighborGroup =
	| 'aliases'
	| 'artists'
	| 'companies'
	| 'credited_artists'
	| 'groups'
	| 'labels'
	| 'linked_master'
	| 'main_release'
	| 'master_releases'
	| 'members'
	| 'parent_label'
	| 'releases'
	| 'sublabels'
	| 'tracks';

export interface Entity {
	id: number;
}

// artist representations
export interface Artist extends Entity {
	name: string;
	active?: boolean;
}

export interface ReleaseArtist extends Artist {
	role?: string;
	tracks?: string;
}

export interface ArtistDocument extends Artist {
	realname?: string | null;
	profile?: string;
	urls?: string[];
	aliases?: Artist[];
	groups?: Artist[];
	members?: Artist[];
	namevariations?: string[];
}

// label representations
export interface Label extends Entity {
	name: string;
	catno?: string;
}

export interface ReleaseCompany extends Label {
	entity_type_name?: string;
}

export interface LabelDocument extends Label {
	profile?: string;
	urls?: string[];
	parent_label?: Label;
	sublabels?: Label[];
}

// release and master representations
export interface ReleaseFormat {
	name: string;
	qty?: string;
	descriptions?: string[];
	text?: string;
}

export interface Track {
	position: string;
	title: string;
	duration?: string;
	extraartists?: ReleaseArtist[];
}

export interface Release extends Entity {
	title: string;
	country?: string;
	format?: string;
	formats?: ReleaseFormat[];
	year?: number;
}

export interface Master extends Release {
	main_release?: number;
}

export interface ArtistRelease extends Master {
	type: 'release' | 'master';
	artist?: string;
	role?: string;
	label?: string;
}

interface LabelRelease extends Release {
	artist?: string;
}

interface MasterVersion extends Master {
	released?: string;
}

export interface MasterDocument extends Master {
	genres?: string[];
	styles?: string[];
	artists?: ReleaseArtist[];
	tracklist?: Track[];
}

export interface ReleaseDocument extends Release {
	genres?: string[];
	styles?: string[];
	tracklist?: Track[];
	released?: string;
	released_formatted?: string;
	artists?: ReleaseArtist[];
	labels?: Label[];
	companies?: ReleaseCompany[];
	extraartists?: ReleaseArtist[];
	master_id?: number;
	notes?: string;
	formats?: ReleaseFormat[];
}

export type EntityDocument =
	| ArtistDocument
	| LabelDocument
	| MasterDocument
	| ReleaseDocument;

export type PagedRelease = 
	| ArtistRelease
	| LabelRelease
	| MasterVersion;

// source data types
export interface SearchResult {
	id: number;
	main_release?: number;
	name?: string;
	title?: string;
	type: EntityType;
	year?: string;
}

interface Pagination {
	page: number;
	pages: number;
	per_page?: number;
	items: number;
	urls?: {
		first?: string;
		prev?: string;
		next?: string;
		last?: string;
	};
}

export interface PagedFetchParams {
	page?: number;
	per_page?: number;
	sort?: string;
};

// response data types
interface PagedResponse {
	pagination: Pagination;
}

export interface SearchResponse extends PagedResponse {
	results: SearchResult[];
}

export interface ArtistReleasesDocument extends PagedResponse {
	releases: ArtistRelease[];
}

export interface LabelReleasesDocument extends PagedResponse {
	releases: Release[];
}

export interface MasterVersionsDocument extends PagedResponse {
	versions: Release[];
}

export type PagedDocument =
	| ArtistReleasesDocument
	| LabelReleasesDocument
	| MasterVersionsDocument;

export type SourceDocumentStatus = 'idle' | 'loading' | 'loaded' | 'failed';

// representation
export interface ExternalUrl {
	href: string;
	label: string;
};

export interface IEntityRepresentation {
	id: string;
	type: EntityType;
	externalId: number;
	name: string;
	label: string;
	metadata?: string;
	neighborGroup?: NeighborGroup;
	relationshipLabel?: string;
	isBlocked?: boolean;
	discogsWebsiteUrl?: string;
	discogsApiUrl?: string;
	youtubeSearchUrl?: string;
};

export interface IEntityInformation {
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
	websites? : ExternalUrl[];
	year?: number;
};
