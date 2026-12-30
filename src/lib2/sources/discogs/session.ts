import documents from './stores/documents.svelte';
import fetchError from './stores/fetch-error.svelte';
import fetchSettings from './stores/fetch-settings.svelte';
import fetchStatus from './stores/fetch-statuses.svelte';
import pagedDocuments from './stores/paged-documents.svelte';
import profiles from './stores/profile-state.svelte';
import rateLimit from './stores/rate-limit.svelte';
import releases from './stores/releases.svelte';

export function clear() {
	releases.clear();
	pagedDocuments.clear();
	fetchStatus.clear();
	fetchError.clear();
	documents.clear();
	profiles.clear();
}


export {
	documents,
	fetchError,
	fetchSettings,
	fetchStatus,
	pagedDocuments,
	profiles,
	rateLimit,
	releases
};
