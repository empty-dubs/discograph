<script lang="ts">
	import { Icon } from 'svelte-awesome';
	import { chevronDown } from 'svelte-awesome/icons';

	type SelectOption = {
		value: string;
		label: string;
	};

	interface Props {
		id: string;
		label?: string;
		options: SelectOption[];
		value: string;
		disabled?: boolean;
		ariaLabel?: string;
	}

	let {
		id,
		label,
		options,
		value = $bindable(),
		disabled = false,
		ariaLabel
	}: Props = $props();

	let open = $state(false);
	let menu = $state<HTMLDivElement | null>(null);
	let menuPosition = $state({ top: 0, left: 0, width: 0 });

	const menuLabel = $derived(`${id}-label`);
	const menuId = $derived(`${id}-listbox`);

	const selectedOption = $derived(options.find((option) => option.value === value)?.label ?? '');

	function updateMenuPosition() {
		if (!menu) return;

		const rect = menu.getBoundingClientRect();

		menuPosition = {
			top: rect.bottom + 4,
			left: rect.left,
			width: rect.width
		};
	}

	function closeMenu() {
		open = false;
	}

	function toggleMenu() {
		if (disabled) return;

		open = !open;

		if (open) updateMenuPosition();
	}

	function selectOption(next: string) {
		value = next;

		closeMenu();
	}

	function handleKeyDown(event: KeyboardEvent) {
		if (disabled) return;

		event.preventDefault();

		// close menu on enter or space
		if (open && (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ')) {
			closeMenu();

			return;
		}

		// open menu on arrow down, up, enter, or space
		if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ')) {
			open = true;

			updateMenuPosition();

			return;
		}

		// navigate through options on arrow up or down
		const currentIndex = options.findIndex((option) => option.value === value);

		const nextIndex = event.key === 'ArrowDown'
			? (currentIndex + 1) % options.length
			: event.key === 'ArrowUp'
				? ((currentIndex + options.length - 1) % options.length)
				: currentIndex;

		if (nextIndex >= 0 && options[nextIndex]) {
			value = options[nextIndex]!.value;
		}
	}

	function onPointerDown(event: PointerEvent) {
			const target = event.target as Node;

			if (menu?.contains(target)) return;

			closeMenu();
		}

	$effect(() => {
		document.addEventListener('pointerdown', onPointerDown);

		window.addEventListener('resize', updateMenuPosition);
		window.addEventListener('scroll', updateMenuPosition, true);

		return () => {
			document.removeEventListener('pointerdown', onPointerDown);

			window.removeEventListener('resize', updateMenuPosition);
			window.removeEventListener('scroll', updateMenuPosition, true);
		};
	});
</script>

{#snippet dropdown()}
	<div class="relative min-w-0" bind:this={menu}>
		<button
			{id}
			type="button"	
			class="ui-field inline-flex w-full items-center justify-between gap-2"
			disabled={disabled}
			aria-label={label ? undefined : ariaLabel}
			aria-labelledby={label ? menuLabel : undefined}
			aria-haspopup="listbox"
			aria-expanded={open}
			aria-controls={menuId}
			onclick={toggleMenu}
			onkeydown={handleKeyDown}
		>
			<span class="min-w-0 truncate">{selectedOption}</span>
			<span class="text-muted shrink-0 {open ? 'rotate-180' : ''}">
				<Icon data={chevronDown} scale={0.7} />
			</span>
		</button>

		{#if open}
			<ul
				id={menuId}
				role="listbox"
				aria-labelledby={label ? menuLabel : id}
				tabindex="-1"
				class="border-border bg-panel fixed z-[200] max-h-48 overflow-y-auto rounded-md border py-1 shadow-lg"
				style:top="{menuPosition.top}px"
				style:left="{menuPosition.left}px"
				style:width="{menuPosition.width}px"

			>
				{#each options as option (option.value)}
					<li role="presentation">
						<button
							type="button"
							role="option"
							aria-selected={option.value === value}
							class="ui-list-button {option.value === value ? 'bg-panel-hover' : ''}"
							onclick={() => selectOption(option.value)}
						>
							{option.label}
						</button>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
{/snippet}

{#if label}
	<div class="ui-stack min-w-0">
		<label class="ui-label" id={menuLabel} for={id}>{label}</label>
		{@render dropdown()}
	</div>
{:else}
	{@render dropdown()}
{/if}
