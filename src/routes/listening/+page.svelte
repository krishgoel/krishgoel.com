<script lang="ts">
	import LatestTrack from '$lib/components/LatestTrack.svelte'
	import type { PageData } from './$types'
	export let data: PageData
</script>

<h1>Top Tracks from this month</h1>
<p class="mb-4">Sourced daily from <a aria-label="My Spotify" href="https://open.spotify.com/user/39emqovi90p90iq1sfbczkan0" target="_blank" class="svelte-1fnyxa0">Spotify ></a></p>

<div class="card rounded-lg py-6 md:px-12 px-6 mb-8">
	<LatestTrack />
</div>

<div class="card rounded-lg py-3 md:px-12 px-6 divide-y divide-[color:var(--rule)]">
	{#each data.topTracks as track}
		<div class="flex items-center gap-4 md:gap-6 py-4">
			{#if track.image}
				<a href={track.url} target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true" class="shrink-0">
					<img src={track.image} alt="" width="64" height="64" loading="lazy" class="w-14 h-14 md:w-16 md:h-16 rounded" />
				</a>
			{/if}
			<div class="min-w-0">
				<h3 class="mt-0"><a href={track.url} target="_blank" rel="noopener noreferrer">{track.name}</a></h3>
				<p class="mb-0">by <strong>{track.artist}</strong></p>
			</div>
		</div>
	{:else}
		<p class="py-6 mb-0">No tracks played this month.</p>
	{/each}
</div>
