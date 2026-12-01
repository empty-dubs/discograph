// entities and relationships
export type EntityType = 'artist' | 'label' | 'release' | 'master';

export type RelationshipType =
	| 'member_of'
	| 'released'
	| 'on_label'
	| 'company_on'
	| 'credited_on'
	| 'version_of'
	| 'sublabel_of'
	| 'alias_of';

export type NeighborGroup =
	| 'aliases'
	| 'members'
	| 'groups'
	| 'parent_label'
	| 'sublabels'
	| 'main_release'
	| 'linked_master'
	| 'artists'
	| 'labels'
	| 'credited_artists'
	| 'companies'
	| 'releases'
	| 'master_releases';

// source data types
export interface SearchResult {
	id: number;
	main_release?: number;
	name?: string;
	resource_url?: string;
	title?: string;
	type: EntityType;
	uri?: string;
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

export type PagedFetchParams = {
	page?: number;
	per_page?: number;
	sort?: string;
};

interface ArtistMember {
	id: number;
	name: string;
	active?: boolean;
	resource_url?: string;
	uri?: string;
}

interface ArtistGroup {
	id: number;
	name: string;
	resource_url?: string;
	uri?: string;
}

interface ArtistAlias {
	id: number;
	name: string;
	resource_url?: string;
}

export interface Artist {
	id: number;
	name: string;
	realname?: string | null;
	profile?: string;
	uri?: string;
	resource_url?: string;
	releases_url?: string;
	urls?: string[];
	members?: ArtistMember[];
	groups?: ArtistGroup[];
	aliases?: ArtistAlias[];
	namevariations?: string[];
}

interface LabelRef {
	id: number;
	name: string;
	catno?: string;
	resource_url?: string;
}

interface Sublabel {
	id: number;
	name: string;
	resource_url?: string;
}

export interface Label {
	id: number;
	name: string;
	profile?: string;
	uri?: string;
	resource_url?: string;
	releases_url?: string;
	urls?: string[];
	sublabels?: Sublabel[];
	parent_label?: LabelRef;
}

interface ReleaseArtist {
	id: number;
	name: string;
	anv?: string;
	join?: string;
	resource_url?: string;
	role?: string;
	tracks?: string;
	uri?: string;
}

interface ReleaseCompany {
	id: number;
	name: string;
	catno?: string;
	entity_type?: string;
	entity_type_name?: string;
	resource_url?: string;
}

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

export interface Master {
	id: number;
	title: string;
	year?: number;
	uri?: string;
	resource_url?: string;
	artists?: Artist[];
	genres?: string[];
	styles?: string[];
	versions_url?: string;
	main_release?: number;
	main_release_url?: string;
	tracklist?: Track[];
}

export interface Release {
	id: number;
	title: string;
	artists?: ReleaseArtist[];
	year?: number;
	released?: string;
	released_formatted?: string;
	uri?: string;
	resource_url?: string;
	labels?: LabelRef[];
	companies?: ReleaseCompany[];
	extraartists?: ReleaseArtist[];
	credits?: ReleaseArtist[];
	master_id?: number;
	master_url?: string;
	genres?: string[];
	styles?: string[];
	country?: string;
	notes?: string;
	tracklist?: Track[];
	formats?: ReleaseFormat[];
}

export type EntityDocument =
	| Artist
	| Label
	| Master
	| Release;

export interface ArtistRelease {
	id: number;
	title: string;
	type: 'release' | 'master';
	year?: number;
	resource_url?: string;
	main_release?: number;
	artist?: string;
	role?: string;
	label?: string;
}

export interface LabelRelease {
	id: number;
	title: string;
	year?: string;
	artist?: string;
	resource_url?: string;
	uri?: string;
}

export interface MasterVersion {
	id: number;
	main_release?: number;
	released?: string;
	resource_url?: string;
	title: string;
	uri?: string;
}

export type PagedRelease = 
	| ArtistRelease
	| LabelRelease
	| MasterVersion;

// response data types
export interface SearchResponse {
	pagination: Pagination;
	results: SearchResult[];
}

export interface ArtistReleasesResponse {
	pagination: Pagination;
	releases: ArtistRelease[];
}

export interface LabelReleasesResponse {
	pagination: Pagination;
	releases: LabelRelease[];
}

export interface MasterVersionsResponse {
	pagination: Pagination;
	versions: MasterVersion[];
}


export type PagedDocument =
	| ArtistReleasesResponse
	| LabelReleasesResponse
	| MasterVersionsResponse;

export interface RateLimitInfo {
	limit: number | null;
	used: number | null;
	remaining: number | null;
	queueClearTimeMs: number | null;
}

export type SourceDocumentStatus = 'idle' | 'loading' | 'loaded' | 'failed';

// navigation
export type ExternalUrl = {
	href: string;
	label: string;
};

export type NavigationPayload = {
	key: string;
	externalId: number;
	label?: string;
	query?: string;
	entityType?: EntityType;
	artist?: string;
	year?: number | string;
};

export type EntityInformation = {
	entityType: EntityType;
	externalId: number;
	displayName: string;
	typeLabel: string;
	discogsUrl?: string;
	profile?: string;
	urls? : ExternalUrl[];
	realname?: string | null;
	namevariations?: string[];
	primaryArtist?: NavigationPayload | null;
	year?: number | string;
	released?: string;
	country?: string;
	format?: string;
	genres?: string[];
	styles?: string[];
	notes?: string;
	tracklist?: Track[];
};
