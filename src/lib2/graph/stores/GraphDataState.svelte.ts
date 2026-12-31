import { SvelteMap } from 'svelte/reactivity';

import type { GraphLink, GraphNode, GraphPatch } from '../types';

class GraphDataState {
	nodes = $state<SvelteMap<string, GraphNode>>(new SvelteMap());
	links = $state<SvelteMap<string, GraphLink>>(new SvelteMap());
	revisionCounter = $state(0);

	get nodeList(): GraphNode[] {
		return Array.from(this.nodes.values());
	}

	get linkList(): GraphLink[] {
		return Array.from(this.links.values());
	}

	get isEmpty(): boolean {
		return this.nodes.size === 0 && this.links.size === 0;
	}

	applyPatch(patch: GraphPatch) {
		// track the previous size of the nodes and links
		const prevNodeSize = this.nodes.size;
		const prevLinkSize = this.links.size;

		// apply the patch to the nodes and links
		for (const node of patch.nodes) {
			const existing = this.nodes.get(node.id);

			this.nodes.set(node.id, existing ? { ...existing, ...node } : node);
		}

		for (const link of patch.links) {
			// prevent link overwrites
			if (this.links.has(link.id)) continue;

			this.links.set(link.id, link);
		}

		// increment the revision counter if the size of the nodes or links has changed
		if (this.nodes.size !== prevNodeSize || this.links.size !== prevLinkSize) {
			this.revisionCounter++;
		}
	}

	updateNode(nodeId: string, patch: Partial<GraphNode>) {
		const existing = this.nodes.get(nodeId);

		if (!existing) return;

		this.nodes.set(nodeId, { ...existing, ...patch });
	}

	removeChildLinks(parentNodeId: string) {
		for (const [linkId, link] of this.links) {
			if (link.parent && link.parent === parentNodeId) this.links.delete(linkId);
		}
	}

	removeNodes(nodeIds: Set<string>) {
		if (nodeIds.size === 0) return;

		for (const id of nodeIds) {
			this.nodes.delete(id);
		}

		for (const [linkId, link] of this.links) {
			if (nodeIds.has(link.parent) || nodeIds.has(link.child)) {
				this.links.delete(linkId);
			}
		}

		this.revisionCounter++;
	}

	clear() {
		this.nodes = new SvelteMap();
		this.links = new SvelteMap();
		this.revisionCounter++;
	}
}

export default new GraphDataState();
