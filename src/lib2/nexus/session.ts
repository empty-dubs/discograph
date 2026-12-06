import { graph } from '../graph/graph';
import { plugin as source } from '../plugins/discogs';

export function resetWorkspace() {
	source.session.clear();
	graph.clear();
}
