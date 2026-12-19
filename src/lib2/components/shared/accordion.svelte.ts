import { setContext } from 'svelte';

import type { Accordion } from './accordion-context';

export function getAccordion(): Accordion {
	let openSectionId = $state<string | null>(null);

	return {
		get openSectionId() {
			return openSectionId;
		},
		toggle(id: string) {
			openSectionId = openSectionId === id ? null : id;
		},
		isOpen(id: string) {
			return openSectionId === id;
		}
	};
}

export function setAccordion(contextKey: symbol) {
	setContext(contextKey, getAccordion());
}
