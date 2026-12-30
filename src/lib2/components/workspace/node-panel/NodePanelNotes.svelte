<script lang="ts">
	import SelectedNode from '../../../nexus/discogs/stores/SelectedNodeState.svelte';
</script>

{const notes = $derived(SelectedNode.info?.notes)}
{const showNotes = $derived(Boolean(notes))}
{const showProfile = $derived(Boolean(SelectedNode.info?.profile))}

{#if showProfile}
	<div class="m-0 text-sm">
		{#if SelectedNode.isProfileLoading}
			<p class="text-muted">Loading profile…</p>
		{:else if SelectedNode.isProfileFailed}
			<p class="text-muted">Could not load profile.</p>
		{:else}
			<p class="whitespace-pre-wrap">{SelectedNode.profileText}</p>
		{/if}
	</div>
{/if}

{#if showNotes}
	<p class="m-0 text-sm whitespace-pre-wrap">{notes}</p>
{/if}
