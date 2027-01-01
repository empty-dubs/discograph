<script lang="ts">
	import NavigationHelperText from '../../shared/NavigationHelperText.svelte';
	import SelectedNode from '../../../nexus/discogs/stores/SelectedNodeState.svelte';
</script>

{const notes = $derived(SelectedNode.info?.notes)}
{const showNotes = $derived(Boolean(notes))}
{const showProfile = $derived(Boolean(SelectedNode.info?.profile))}

{#if showProfile}
	<div class="flex h-full min-h-0 flex-col text-sm">
		{#if SelectedNode.isProfileLoading}
			<NavigationHelperText message="Loading profile…" />
		{:else if SelectedNode.isProfileFailed}
			<NavigationHelperText message="Could not load profile." />
		{:else}
			<p class="whitespace-pre-wrap pr-3">{SelectedNode.profileText}</p>
		{/if}
	</div>
{/if}

{#if showNotes}
	<p class="m-0 text-sm whitespace-pre-wrap">{notes}</p>
{/if}
