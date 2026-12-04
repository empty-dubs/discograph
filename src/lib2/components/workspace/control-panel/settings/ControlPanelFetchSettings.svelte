<script lang="ts">
	import { fetchSettings } from '../../../../sources/discogs/stores/fetch-settings.svelte';

	import NumberInput from '../../../shared/NumberInput.svelte';
	import SelectMenu from '../../../shared/SelectMenu.svelte';
</script>

<div class="flex w-full flex-col gap-3 md:w-44" role="group" aria-label="Fetch settings">
	<SelectMenu
		id="fetch-order"
		label="Release fetch order"
		bind:value={fetchSettings.fetchOrder}
		options={[
			{ value: 'year', label: 'Year' },
			{ value: 'title', label: 'Title' }
		]}
	/>

	<NumberInput
		id="fetch-count"
		label="Release fetch count"
		max={100}
		bind:value={fetchSettings.fetchCount}
	/>
</div>
