import { graph } from '../../../graph/graph';
import { collectDescendants } from '../../../graph/operations/crawl';
import { runPatchLoadAction } from '../load-runner';
import { plugin as source } from '../../../plugins/discogs';
import { profileState } from '../../../sources/discogs/stores/profile-state.svelte';

import type { EntityDocument, EntityType, NeighborGroup, NavigationPayload, PagedDocument } from '../../../plugins/discogs';

class SelectedNodeState {
	id = $derived(graph.presentation.selectedId);
	attributes = $derived(this.id ? graph.data.nodes.get(this.id) : undefined);
	document = $derived(this.id ? source.stores.documentStore.get(this.id) : undefined);
	isBlocked = $derived(this.attributes? source.fetch.isBlocked(this.attributes.type as EntityType, this.attributes.externalId): false);
	entityDocumentStatus = $derived(this.id ? source.stores.fetchStatus.get(this.id) ?? 'idle' : undefined);
	isEntityDocumentLoading = $derived(this.entityDocumentStatus === 'loading');
	isEntityDocumentLoaded = $derived(this.entityDocumentStatus === 'loaded');
	isEntityDocumentFailed = $derived(this.entityDocumentStatus === 'failed');
	isLoading = $derived(this.id ? source.stores.loadProgress.isInFlight(this.id) : false);
	entityInfo = $derived(this.document && this.attributes ? source.queries.getEntityInformation(this.document, this.attributes.type as EntityType) : undefined);
	profileStatus = $derived(this.id ? profileState.getStatus(this.id) : undefined);
	profileText = $derived(this.id && this.entityInfo ? profileState.getText(this.id) ?? this.entityInfo.profile : undefined);
	isProfileLoading = $derived(this.profileStatus === 'loading');
	isProfileFetched = $derived(this.profileStatus === 'fetched');
	isProfileFailed = $derived(this.profileStatus === 'failed');
	hasReleaseParentType = $derived(this.attributes ? source.queries.isReleaseParentType(this.attributes.type) : false);
	hasReleaseData = $derived(this.id ? source.queries.hasReleaseData(this.id) : false);
	totalReleasesCount = $derived(this.id && this.attributes ? source.queries.getTotalReleasesCount(this.id, this.attributes.type as EntityType) : null);

	navigation = $derived(
		this.attributes && this.entityInfo
		? {
			key: this.attributes.id,
			label: this.entityInfo.displayName,
			query: this.entityInfo.displayName,
			externalId: this.entityInfo.externalId,
			entityType: this.entityInfo.entityType,
			artist: this.entityInfo.primaryArtist?.label,
			year: this.entityInfo.year 
		}
		: null
	);

	hasChildren = $derived(this.id ? (graph.expansion.parentChildAdjacencyList.get(this.id) ?? new Set()).size > 0 : false);
	releases = $derived(this.id && this.attributes ? source.queries.getReleases(this.id, this.attributes.type as EntityType) : []);
	relatedEntityGroups = $derived(this.attributes && this.document ? source.queries.getRelatedEntityGroups(this.document, this.attributes.type as EntityType) : []);
	neighborTypes = $derived(this.attributes && !this.isBlocked ? source.constants.neighborTypes[this.attributes.type as EntityType] ?? [] : []);

	relatedEntities(neighborGroup: NeighborGroup): NavigationPayload[] {
		if (!this.attributes || !this.document) return [];

		return source.queries.getRelatedEntities(
			this.document,
			this.attributes.type as EntityType,
			neighborGroup
		);
	}

	isNeighborGroupExhausted(neighborGroup: NeighborGroup): boolean {
		if (!this.id || !this.document || !this.attributes) return true;

		const relatedEntities = source.queries.getRelatedEntities(this.document, this.attributes.type as EntityType, neighborGroup as NeighborGroup);
		const relatedEntityType = source.constants.relatedEntityTypeMap[neighborGroup];

		if (!relatedEntities || !relatedEntityType) return true;

		const eligibleNeighbors = relatedEntities.filter((entity) => {
			const relatedEntityId = source.compositions.getEntityId(relatedEntityType, entity.externalId);

			return (
				!graph.expansion.parentChildAdjacencyList.get(this.id!)?.has(relatedEntityId) &&
				!graph.expansion.parentChildAdjacencyList.get(relatedEntityId)?.has(this.id!) &&
				!source.fetch.isBlocked(relatedEntityType as EntityType, entity.externalId)
			);
		});

		return eligibleNeighbors.length === 0;
	}

	collapseNode() {
		if (!this.id || !this.hasChildren) return;

		const descendants = collectDescendants(this.id, graph.expansion.parentChildAdjacencyList, graph.expansion.childParentAdjacencyList);

		if (descendants.size === 0) return;

		graph.data.removeNodes(descendants);
		graph.data.removeChildLinks(this.id);
		graph.expansion.collapse(this.id, descendants);

		source.stores.releasesStore.delete(descendants);
		source.stores.pagedDocumentStore.delete(descendants);
		source.stores.documentStore.delete(descendants);
		source.stores.fetchStatus.delete(descendants);
		profileState.delete(descendants);

		source.stores.pagedDocumentStore.delete(new Set([this.id]));
		source.stores.releasesStore.delete(new Set([this.id]));
		profileState.delete(new Set([this.id]));
	}

	hasMorePages(neighborGroup: NeighborGroup): boolean {
		if (!this.id) return false;

		const document = source.stores.pagedDocumentStore.get(this.id, neighborGroup);

		if (!document) return false;

		return document.pagination ? document.pagination.page < document.pagination.pages : false;
	}

	hasPagedDocument(neighborGroup: NeighborGroup): boolean {
		if (!this.id) return false;

		return source.stores.pagedDocumentStore.has(this.id, neighborGroup);
	}

	async loadEntityDocument() {
		if (!this.attributes) return;

		void source.queries.getEntityDocument(this.attributes.type as EntityType, this.attributes.externalId);
	}

	async runLoadAction(neighborGroup: NeighborGroup) {
		if (!this.attributes) return;

		if (neighborGroup === 'master_releases' || neighborGroup === 'releases') {
			const document = await source.fetch.fetchPagedDocument(this.attributes.type as EntityType, this.attributes.externalId, neighborGroup);

			await runPatchLoadAction(this.attributes.id, this.attributes.type as EntityType, neighborGroup, document as PagedDocument);
		} else {
			await runPatchLoadAction(this.attributes.id, this.attributes.type as EntityType, neighborGroup, this.document as EntityDocument);
		}
	}

	async fetchProfile() {
		if (!this.id || !this.entityInfo?.profile) return;

		const status = profileState.getStatus(this.id);

		if (status === 'fetched' || status === 'loading' || this.isEntityDocumentLoading) return;

		profileState.setLoading(this.id);

		try {
			const profileText = await source.queries.normalizeProfileText(this.entityInfo.profile);

			profileState.setFetched(this.id, profileText);
		} catch {
			profileState.setFailed(this.id);
		}
	}
}

export default new SelectedNodeState();
