import { SvelteMap } from 'svelte/reactivity';

type ProfileStatus = 'idle' | 'loading' | 'fetched' | 'failed';

type ProfileState = {
	status: ProfileStatus;
	text?: string;
};

class ProfileStateStore {
	profiles = $state<SvelteMap<string, ProfileState>>(new SvelteMap());

	getStatus(id: string): ProfileStatus {
		return this.profiles.get(id)?.status ?? 'idle';
	}

	getText(id: string): string | undefined {
		const profile = this.profiles.get(id);

		if (profile?.status !== 'fetched') return;

		return profile.text;
	}

	setLoading(id: string) {
		this.profiles.set(id, { status: 'loading' });
	}

	setFetched(id: string, text: string) {
		this.profiles.set(id, { status: 'fetched', text });
	}

	setFailed(id: string) {
		this.profiles.set(id, { status: 'failed' });
	}

	delete(ids: Iterable<string>) {
		for (const id of ids) this.profiles.delete(id);
	}

	clear() {
		this.profiles = new SvelteMap();
	}
}

export default new ProfileStateStore();
