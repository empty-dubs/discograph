import { graph } from '../../../graph/graph';
import { collectDescendants } from '../../../graph/operations/crawl';
import { isNeighborGroupExhausted } from '../crawler';
import { runAdHocPatch, runBatchPatch } from '../loader';
import { plugin as source } from '../../../plugins/discogs';

import type { EntityRepresentation, EntityType, MasterDocument, NeighborGroup, ReleaseDocument } from '../../../plugins/discogs';

class SelectedNodeState {
	id = $derived(graph.presentation.selectedId);
	attributes = $derived(this.id ? graph.data.nodes.get(this.id) : undefined);
	document = $derived(this.id ? source.session.documentStore.get(this.id) : undefined);
	isBlocked = $derived(this.attributes? source.fetch.isBlocked(this.attributes.type as EntityType, this.attributes.externalId): false);
	entityDocumentStatus = $derived(this.id ? source.session.fetchStatus.get(this.id) ?? 'idle' : undefined);
	isEntityDocumentLoading = $derived(this.entityDocumentStatus === 'loading');
	isEntityDocumentLoaded = $derived(this.entityDocumentStatus === 'loaded');
	isEntityDocumentFailed = $derived(this.entityDocumentStatus === 'failed');
	isLoading = $state(false);
	entityInfo = $derived(this.document && this.attributes ? source.queries.getEntityInformation(this.document, this.attributes.type as EntityType) : undefined);
	profileStatus = $derived(this.id ? source.session.profileState.getStatus(this.id) : undefined);
	profileText = $derived(this.id && this.entityInfo ? source.session.profileState.getText(this.id) ?? this.entityInfo.profile : undefined);
	isProfileLoading = $derived(this.profileStatus === 'loading');
	isProfileFetched = $derived(this.profileStatus === 'fetched');
	isProfileFailed = $derived(this.profileStatus === 'failed');
	hasReleaseParentType = $derived(this.attributes ? source.queries.isReleaseParentType(this.attributes.type) : false);
	hasReleaseData = $derived(this.id ? source.queries.hasReleaseData(this.id) : false);
	totalReleasesCount = $derived(this.id && this.attributes ? source.queries.getTotalReleasesCount(this.id, this.attributes.type as EntityType) : null);

	representation: EntityRepresentation | undefined = $derived(
		this.attributes && this.entityInfo
		? {
			key: this.attributes.id,
			label: this.entityInfo.displayName,
			entityName: this.entityInfo.displayName,
			externalId: this.entityInfo.externalId,
			entityType: this.entityInfo.entityType,
			urls: {
				discogsWebsiteUrl: source.compositions.getDiscogsWebsiteUrl(this.entityInfo.entityType, this.entityInfo.externalId),
				discogsApiUrl: source.compositions.getDiscogsApiUrl(this.entityInfo.entityType, this.entityInfo.externalId),
				youtubeSearchUrl: source.compositions.getYouTubeSearchUrl({
					query: this.entityInfo.displayName,
					entityType: this.entityInfo.entityType,
					artist: this.entityInfo.primaryArtist?.entityName,
					year: this.entityInfo.year,
				}),
			},
		}
		: undefined
	);

	hasChildren = $derived(this.id ? (graph.expansion.parentChildAdjacencyList.get(this.id) ?? new Set()).size > 0 : false);
	releases = $derived(this.id && this.attributes ? source.queries.getReleases(this.id, this.attributes.type as EntityType) : []);
	relatedEntityGroups = $derived(this.attributes && this.document ? source.queries.getRelatedEntityGroups(this.document, this.attributes.type as EntityType) : []);
	neighborTypes = $derived(this.attributes && !this.isBlocked ? source.constants.neighborTypes[this.attributes.type as EntityType] ?? [] : []);

	relatedEntities(neighborGroup: NeighborGroup): EntityRepresentation[] {
		if (!this.attributes || !this.document) return [];

		return source.queries.getRelatedEntities(this.document, this.attributes.type as EntityType, neighborGroup);
	}

	isNeighborGroupExhausted(neighborGroup: NeighborGroup): boolean {
		if (!this.id || !this.document || !this.attributes) return true;

		return isNeighborGroupExhausted(this.id, this.document, this.attributes.type as EntityType, neighborGroup);
	}

	collapseNode() {
		if (!this.id || !this.hasChildren) return;

		const descendants = collectDescendants(this.id, graph.expansion.parentChildAdjacencyList, graph.expansion.childParentAdjacencyList);

		if (descendants.size === 0) return;

		graph.data.removeNodes(descendants);
		graph.data.removeChildLinks(this.id);
		graph.expansion.collapse(this.id, descendants);

		source.session.releasesStore.delete(descendants);
		source.session.pagedDocumentStore.delete(descendants);
		source.session.documentStore.delete(descendants);
		source.session.fetchStatus.delete(descendants);
		source.session.profileState.delete(descendants);

		source.session.pagedDocumentStore.delete(new Set([this.id]));
		source.session.releasesStore.delete(new Set([this.id]));
		source.session.profileState.delete(new Set([this.id]));
	}

	hasMorePages(neighborGroup: NeighborGroup): boolean {
		if (!this.id) return false;

		const document = source.session.pagedDocumentStore.get(this.id, neighborGroup);

		if (!document) return false;

		return document.pagination ? document.pagination.page < document.pagination.pages : false;
	}

	hasPagedDocument(neighborGroup: NeighborGroup): boolean {
		if (!this.id) return false;

		return source.session.pagedDocumentStore.has(this.id, neighborGroup);
	}

	async loadEntityDocument() {
		if (!this.attributes) return;

		void source.queries.getEntityDocument(this.attributes.type as EntityType, this.attributes.externalId);
	}

	async runPatch(neighborGroup: NeighborGroup, representation?: EntityRepresentation) {
		if (!this.attributes || !this.representation || !this.document) return;

		this.isLoading = true;

		try {
			if (representation) {
				runAdHocPatch(this.attributes.id, this.attributes.type as EntityType, neighborGroup, representation);
			}
			else if (neighborGroup === 'main_release' || neighborGroup === 'linked_master') {
				const representation = neighborGroup === 'main_release'
					? source.queries.getMasterMainReleaseRepresentation(this.document as MasterDocument)
					: source.queries.getReleaseMasterRepresentation(this.document as ReleaseDocument);
				runAdHocPatch(this.attributes.id, this.attributes.type as EntityType, neighborGroup, representation);
			} else if (neighborGroup === 'master_releases' || neighborGroup === 'releases') {
				const document = await source.fetch.fetchPagedDocument(this.attributes.type as EntityType, this.attributes.externalId, neighborGroup);

				if (!document) return;

				runBatchPatch(this.attributes.id, this.attributes.type as EntityType, neighborGroup, document);
			} else {
				runBatchPatch(this.attributes.id, this.attributes.type as EntityType, neighborGroup, this.document);
			}
		} finally {
			this.isLoading = false;
		}
	}

	async fetchProfile() {
		if (!this.id || !this.entityInfo?.profile) return;

		const status = source.session.profileState.getStatus(this.id);

		if (status === 'fetched' || status === 'loading' || this.isEntityDocumentLoading) return;

		source.session.profileState.setLoading(this.id);

		try {
			const profileText = await source.queries.normalizeProfileText(this.entityInfo.profile);

			source.session.profileState.setFetched(this.id, profileText);
		} catch {
			source.session.profileState.setFailed(this.id);
		}
	}
}

export default new SelectedNodeState();
