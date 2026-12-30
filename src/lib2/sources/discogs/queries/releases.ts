import { RELEASES_TAB_NEIGHBOR_GROUPS } from '../constants';
import { getEntityName, getReleaseRepresentation, getReleaseYear } from './representation';
import { documentStore, fetchSettings, pagedDocumentStore, releasesStore } from '../session';

import type { EntityType, IEntityRepresentation, PagedRelease, Release } from '../types';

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

export function getReleases(id: string, entityType: EntityType): IEntityRepresentation[] {
	if (
		!documentStore.has(id)
		|| !isReleaseParentType(entityType)
		|| !hasReleaseData(id)
	) return [];

	return collectReleases(id)
		.sort((a, b) => {
			if (fetchSettings.fetchOrder === 'title') {
				return getEntityName(a, 'release').localeCompare(getEntityName(b, 'release'));
			} else {
				const yearDiff = getReleaseYearForSort(a) - getReleaseYearForSort(b);

				if (yearDiff !== 0) return yearDiff;
	
				return getEntityName(a, 'release').localeCompare(getEntityName(b, 'release'));
			}
		})
		.map((release) => getReleaseRepresentation(release, id));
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
