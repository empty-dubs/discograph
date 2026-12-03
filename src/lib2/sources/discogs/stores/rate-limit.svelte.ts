import { dev } from '$app/environment';

class RateLimitStore {
	private static readonly MAX_REQUESTS_PER_MINUTE = dev ? 55 : 20;
	private static readonly SLOT_RELEASE_BUFFER_MS = 50;
	private static readonly WINDOW_MS = 60_000;

	private static requestTimestamps: number[] = [];

	private lastCrawlTimestamp: number = 0;
	private refreshTimeout: ReturnType<typeof setTimeout> | undefined = undefined;
	private queueClearTimeMs: number | null = null;

	limit: number = RateLimitStore.MAX_REQUESTS_PER_MINUTE;

	used = $state(0);

	remaining = $derived(this.limit - this.used);
	isRateLimited = $derived(this.remaining <= 0);
	text = $derived(`${this.remaining}/${this.limit} API requests remaining`);

	private static pruneTimestamps(now: number): void {
		while (
			RateLimitStore.requestTimestamps.length > 0
			&& now - RateLimitStore.requestTimestamps[0]! >= RateLimitStore.WINDOW_MS
		) {
			RateLimitStore.requestTimestamps.shift();
		}
	}
	private static getWaitMs(now: number): number {
		return RateLimitStore.WINDOW_MS - (now - RateLimitStore.requestTimestamps[0]!) + 2 * RateLimitStore.SLOT_RELEASE_BUFFER_MS;
	}

	private static async waitForSlot(): Promise<void> {
		let now = Date.now();
		
		while (true) {
			RateLimitStore.pruneTimestamps(now);

			if (RateLimitStore.requestTimestamps.length < RateLimitStore.MAX_REQUESTS_PER_MINUTE) {
				RateLimitStore.requestTimestamps.push(now);

				return;
			}

			await new Promise((resolve) => setTimeout(resolve, RateLimitStore.getWaitMs(now)));

			now = Date.now();
		}
	}

	private clearTimer(): void {
		if (this.refreshTimeout !== undefined) {
			clearTimeout(this.refreshTimeout);

			this.refreshTimeout = undefined;
		}
	}

	refresh(): void {
		this.clearTimer();

		const now = Date.now();

		RateLimitStore.pruneTimestamps(now);

		this.used = RateLimitStore.requestTimestamps.length;
		this.queueClearTimeMs = this.used === 0 ? null : RateLimitStore.getWaitMs(now);

		if (this.queueClearTimeMs === null) return;

		this.refreshTimeout = setTimeout(() => this.refresh(), this.queueClearTimeMs);
	}

	async acquireSlot(): Promise<void> {
		await RateLimitStore.waitForSlot();

		this.refresh();
	}

	async acquireCrawlSlot(): Promise<void> {
		const delayMs = Math.ceil(RateLimitStore.WINDOW_MS / RateLimitStore.MAX_REQUESTS_PER_MINUTE);
		const elapsed = Date.now() - this.lastCrawlTimestamp;

		if (this.lastCrawlTimestamp > 0 && elapsed < delayMs) {
			await new Promise((resolve) => setTimeout(resolve, delayMs - elapsed));
		}

		this.lastCrawlTimestamp = Date.now();
	}
}

export const rateLimit = new RateLimitStore();
