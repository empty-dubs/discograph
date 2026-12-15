import { RELEASES_TAB_NEIGHBOR_GROUPS } from '../constants';
import { documentStore } from '../stores/documents.svelte';
import { pagedDocumentStore } from '../stores/paged-documents.svelte';
import { releasesStore } from '../stores/releases.svelte';
import { fetchSettings } from '../stores/fetch-settings.svelte';

import { getReleaseRepresentation, getReleaseTitle, getReleaseYear } from './representation';

import type { EntityRepresentation, EntityType, PagedRelease, Release } from '../types';

export function hasReleaseData(id: string): boolean {
	return (
		releasesStore.get(id, 'releases').length > 0
		|| releasesStore.get(id, 'master_releases').length > 0
	);
}

export function isReleaseParentType(type: string): boolean {
	return type === 'artist' || type === 'label' || type === 'master';
}

function collectReleases(id: string): PagedRelease[] {
	const allReleases: PagedRelease[] = [];

	for (const neighborGroup of RELEASES_TAB_NEIGHBOR_GROUPS) {
		const releases = releasesStore.get(id, neighborGroup);

		allReleases.push(...releases);
	}

	return allReleases;
}

function getReleaseYearForSort(release: Release): number {
	const year = getReleaseYear(release);

	if (!year) return Number.NEGATIVE_INFINITY;

	return Number.isFinite(year) ? year : Number.NEGATIVE_INFINITY;
}

export function getReleases(id: string, entityType: EntityType): EntityRepresentation[] {
	if (
		!documentStore.has(id)
		|| !isReleaseParentType(entityType)
		|| !hasReleaseData(id)
	) return [];

	return collectReleases(id)
		.sort((a, b) => {
			if (fetchSettings.fetchOrder === 'title') {
				return getReleaseTitle(a).localeCompare(getReleaseTitle(b));
			} else {
				const yearDiff = getReleaseYearForSort(a) - getReleaseYearForSort(b);

				if (yearDiff !== 0) return yearDiff;
	
				return getReleaseTitle(a).localeCompare(getReleaseTitle(b));
			}
		})
		.map((release) => getReleaseRepresentation(id, release));
}

export function getTotalReleasesCount(id: string, entityType: EntityType): number | null {
	if (!id || !entityType) return null;

	if (!isReleaseParentType(entityType)) return null;

	for (const neighborGroup of RELEASES_TAB_NEIGHBOR_GROUPS) {
		const document = pagedDocumentStore.get(id, neighborGroup);

		if (document?.pagination?.items != null) return document.pagination.items;
	}

	return null;
}
