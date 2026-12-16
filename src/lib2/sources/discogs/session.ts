import { documentStore } from './stores/documents.svelte';
import { fetchError } from './stores/fetch-error.svelte';
import { fetchSettings } from './stores/fetch-settings.svelte';
import { fetchStatus } from './stores/fetch-statuses.svelte';
import { pagedDocumentStore } from './stores/paged-documents.svelte';
import { profileState } from './stores/profile-state.svelte';
import { rateLimit } from './stores/rate-limit.svelte';
import { releasesStore } from './stores/releases.svelte';

export function clear() {
	releasesStore.clear();
	pagedDocumentStore.clear();
	fetchStatus.clear();
	fetchError.clear();
	documentStore.clear();
	profileState.clear();
}


export {
	documentStore,
	fetchError,
	fetchSettings,
	fetchStatus,
	pagedDocumentStore,
	profileState,
	rateLimit,
	releasesStore
};
