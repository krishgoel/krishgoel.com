<script lang="ts">
	import LatestTrack from '$lib/components/LatestTrack.svelte'
	import type { PageData } from './$types'
	export let data: PageData
</script>

<h1>Top Tracks from this month</h1>
<p class="mb-4">Sourced daily from <a aria-label="My Spotify" href="https://open.spotify.com/user/39emqovi90p90iq1sfbczkan0" target="_blank" class="svelte-1fnyxa0">Spotify ></a></p>

<div class="card rounded-lg py-6 md:px-12 px-6 mb-8">
	<LatestTrack headingClass="mt-0" />
</div>

<div class="card rounded-lg py-3 md:px-12 px-6 divide-y divide-[color:var(--rule)]">
	{#each data.topTracks as track}
		<div class="py-6">
			<h3>{track.name}</h3>
			<p class="mb-0">by <strong>{track.artist}</strong></p>
		</div>
	{:else}
		<p class="py-6 mb-0">No tracks played this month.</p>
	{/each}
</div>
