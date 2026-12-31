import { SvelteMap } from "svelte/reactivity";

import type { FetchStatus } from '../types';

class FetchStatusStore {
	status = $state<SvelteMap<string, FetchStatus>>(new SvelteMap());

    get(id: string): string | undefined {
        return this.status.get(id)
    }

    set(id: string, state: FetchStatus) {
        this.status.set(id, state);
    }

	delete(ids: Iterable<string>) {
		for (const id of ids) this.status.delete(id);
	}

    clear() {
        this.status = new SvelteMap();
    }
}
export default new FetchStatusStore();
