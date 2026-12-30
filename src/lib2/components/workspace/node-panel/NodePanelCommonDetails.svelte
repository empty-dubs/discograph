<script lang="ts">
	import SelectedNodeState from '../../../nexus/discogs/stores/SelectedNodeState.svelte';

	import EntityTypeBadge from './EntityTypeBadge.svelte';
	import NavigationElement from '../../shared/NavigationElement.svelte';
	import NodeDetailRow from './NodeDetailRow.svelte';

	import type { EntityType } from '../../../plugins/discogs';

	const node = $derived(SelectedNodeState);
	const entityInfo = $derived(node.entityInfo);
	const representation = $derived(node.representation);
</script>

{const country = $derived(entityInfo?.country)}
{const entityName = $derived(representation?.name)}
{const entityType = $derived(representation?.type)}
{const format = $derived(entityInfo?.format)}
{const genres = $derived(entityInfo?.genres ?? [])}
{const primaryArtist = $derived(entityInfo?.primaryArtist)}
{const released = $derived(entityInfo?.released)}
{const styles = $derived(entityInfo?.styles ?? [])}
{const year = $derived(entityInfo?.year)}

{const showCountry = $derived(Boolean(country))}
{const showFormat = $derived(Boolean(format))}
{const showGenres = $derived(genres!.length > 0)}
{const showPrimaryArtist = $derived(Boolean(primaryArtist))}
{const showReleaseYear = $derived(Boolean(released) && String(released) !== String(year))}
{const showStyles = $derived(styles!.length > 0)}
{const showYear = $derived(Boolean(year))}

{const totalReleasesCount = $derived(node.totalReleasesCount)}
{const releaseTotalLabel = $derived(representation?.type === 'master' ? 'Versions' : 'Releases')}
{const showReleaseTotal = $derived(totalReleasesCount !== null)}

<dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
	<NodeDetailRow label="Name">{entityName}</NodeDetailRow>
	<EntityTypeBadge type={entityType as EntityType}/>
	<NodeDetailRow label="Artist" show={showPrimaryArtist}>
		<NavigationElement representation={primaryArtist!} hasPill={false} class="px-0 py-0.5" />
	</NodeDetailRow>
	<NodeDetailRow label={releaseTotalLabel} show={showReleaseTotal}>
		{totalReleasesCount!.toLocaleString()}
	</NodeDetailRow>
	<NodeDetailRow label="Year" show={showYear}>{year}</NodeDetailRow>
	<NodeDetailRow label="Genres" show={showGenres}>{genres.join(', ')}</NodeDetailRow>
	<NodeDetailRow label="Styles" show={showStyles}>{styles.join(', ')}</NodeDetailRow>
	<NodeDetailRow label="Released" show={showReleaseYear}>{released}</NodeDetailRow>
	<NodeDetailRow label="Country" show={showCountry}>{country}</NodeDetailRow>
	<NodeDetailRow label="Format" show={showFormat}>{format}</NodeDetailRow>
</dl>
