import { graph } from '../../../graph/graph';
import { collectDescendants } from '../../../graph/operations/crawl';
import { isNeighborGroupExhausted } from '../crawler';
import { runAdHocPatch, runBatchPatch } from '../loader';
import { plugin as source } from '../../../plugins/discogs';

import type { EntityType, IEntityRepresentation, MasterDocument, NeighborGroup, ReleaseDocument } from '../../../plugins/discogs';

class SelectedNodeState {
	isLoading = $state(false);

	id = $derived(graph.presentation.selectedId);
	attributes = $derived(this.id ? graph.data.nodes.get(this.id) : undefined);
	document = $derived(this.id ? source.session.documentStore.get(this.id) : undefined);

	representation = $derived(this.document && this.attributes ? source.queries.getEntityRepresentation(this.document, this.attributes.type as EntityType) : undefined);
	entityInfo = $derived(this.document && this.representation ? source.queries.getEntityInformation(this.document, this.representation.type) : undefined);

	isBlocked = $derived(this.representation?.isBlocked ?? true);
	entityDocumentStatus = $derived(this.id ? source.session.fetchStatus.get(this.id) ?? 'idle' : undefined);
	profileStatus = $derived(this.id ? source.session.profileState.getStatus(this.id) : undefined);

	neighborTypes = $derived(this.representation && !this.isBlocked ? source.constants.neighborTypes[this.representation.type] : []);
	relatedEntityGroups = $derived(this.document && this.representation ? source.queries.getRelatedEntityGroups(this.document, this.representation.type) : []);

	releases = $derived(this.id && this.representation ? source.queries.getReleases(this.id, this.representation.type) : []);
	totalReleasesCount = $derived(this.id && this.representation ? source.queries.getTotalReleasesCount(this.id, this.representation.type) : null);

	profileText = $derived(this.id && this.entityInfo ? source.session.profileState.getText(this.id) ?? this.entityInfo.profile : undefined);

	hasChildren = $derived(this.id ? (graph.expansion.parentChildAdjacencyList.get(this.id) ?? new Set()).size > 0 : false);
	hasReleaseData = $derived(this.id ? source.queries.hasReleaseData(this.id) : false);
	hasReleaseParentType = $derived(this.representation ? source.queries.isReleaseParentType(this.representation.type) : false);
	isEntityDocumentLoading = $derived(this.entityDocumentStatus === 'loading');
	isEntityDocumentLoaded = $derived(this.entityDocumentStatus === 'loaded');
	isEntityDocumentFailed = $derived(this.entityDocumentStatus === 'failed');
	isProfileLoading = $derived(this.profileStatus === 'loading');
	isProfileFetched = $derived(this.profileStatus === 'fetched');
	isProfileFailed = $derived(this.profileStatus === 'failed');

	relatedEntities(neighborGroup: NeighborGroup): IEntityRepresentation[] {
		if (!this.document || !this.representation) return [];

		return source.queries.getRelatedEntities(this.document, this.representation.type, neighborGroup);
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

	isNeighborGroupExhausted(neighborGroup: NeighborGroup): boolean {
		if (!this.id || !this.document || !this.representation) return true;

		return isNeighborGroupExhausted(this.id, this.document, this.representation.type, neighborGroup);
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

	async loadEntityDocument() {
		if (!this.attributes) return;

		void source.queries.getEntityDocument(this.attributes as IEntityRepresentation);
	}

	async runPatch(neighborGroup: NeighborGroup, neighbor?: IEntityRepresentation) {
		if (!this.id || !this.representation || !this.document) return;

		this.isLoading = true;

		try {
			if (neighbor) {
				runAdHocPatch(this.id, this.representation.type, neighbor);
			}
			else if (neighborGroup === 'main_release' || neighborGroup === 'linked_master') {
				const neighbor = neighborGroup === 'main_release'
					? source.queries.getMasterMainReleaseRepresentation(this.document as MasterDocument)
					: source.queries.getReleaseMasterRepresentation(this.document as ReleaseDocument);
				runAdHocPatch(this.id, this.representation.type, neighbor);
			} else if (neighborGroup === 'master_releases' || neighborGroup === 'releases') {
				const document = await source.fetch.fetchPagedDocument(this.id, this.representation, neighborGroup);

				if (!document) return;

				runBatchPatch(this.id, this.representation.type, neighborGroup, document);
			} else {
				runBatchPatch(this.id, this.representation.type, neighborGroup, this.document);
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
