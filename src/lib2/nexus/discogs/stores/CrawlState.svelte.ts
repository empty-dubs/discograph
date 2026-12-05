class CrawlState {
	depth = $state(1);
	isRunning = $state(false);
	cancelRequested = $state(false);

	beginCrawl() {
		this.cancelRequested = false;
		this.isRunning = true;
	}

	cancelCrawl() {
		if (this.isRunning) this.cancelRequested = true;
	}

	finishCrawl() {
		this.isRunning = false;
		this.cancelRequested = false;
	}
}

export const crawlState = new CrawlState();
