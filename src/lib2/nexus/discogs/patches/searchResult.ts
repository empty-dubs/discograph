import { plugin as source } from '../../../plugins/discogs';
import { createNode } from '../../../graph/factory';

import type { GraphPatch } from '../../../graph/types';
import type { EntityDocument, EntityType } from '../../../plugins/discogs';

export function searchResultPatch(document: EntityDocument, entityType: EntityType): GraphPatch {
	return {
		nodes: [
			createNode(
				source.compositions.getEntityId(entityType, document.id),
				entityType,
				source.queries.getEntityDisplayName(document, entityType),
				document.id
			)
		],
		links: []
	};
}
