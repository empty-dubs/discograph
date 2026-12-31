import { graph } from '../graph/graph';
import { plugin as source } from '../plugins/discogs';

export function resetSession() {
	source.session.clear();
	graph.clear();
}
