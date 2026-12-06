import { defaultNodePresentation } from '../graph/presentation';
import { plugin as source } from '../plugins/discogs';

import type { NodePresentation } from '../graph/presentation';

export function nodePresentation(type: string): NodePresentation {
	const presentation = source.presentation.entities[type];

	if (presentation) return {
		color: presentation.color,
		radius: presentation.radius
	};

	return defaultNodePresentation;
}
