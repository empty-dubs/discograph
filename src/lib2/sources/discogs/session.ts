import documents from './stores/documents.svelte';
import fetchError from './stores/fetch-error.svelte';
import fetchSettings from './stores/fetch-settings.svelte';
import pagedDocuments from './stores/paged-documents.svelte';
import profiles from './stores/profiles.svelte';
import rateLimit from './stores/rate-limit.svelte';
import releases from './stores/releases.svelte';

export function clear() {
	releases.clear();
	pagedDocuments.clear();
	fetchError.clear();
	documents.clear();
	profiles.clear();
}


export {
	documents,
	fetchError,
	fetchSettings,
	pagedDocuments,
	profiles,
	rateLimit,
	releases
};
