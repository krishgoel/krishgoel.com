<script lang="ts">
	import LatestTrack from '$lib/components/LatestTrack.svelte'
	import type { PageData } from './$types'
	export let data: PageData
</script>

<h1>Top Tracks from this week</h1>
<p class="mb-4">Sourced daily from <a aria-label="My ListenBrainz" href="https://listenbrainz.org/user/krishgoel" target="_blank" class="svelte-1fnyxa0">ListenBrainz ></a></p>

<div class="card rounded-lg py-6 md:px-12 px-6 mb-8">
	<LatestTrack headingClass="mt-0" />
</div>

<div class="card rounded-lg py-3 md:px-12 px-6 divide-y divide-[color:var(--rule)]">
	{#each data.topTracks as track}
		<div class="py-6">
			<h3>{track.name}</h3>
			<p class="mb-0">by <strong>{track.artist}</strong> [{track.playCount} {track.playCount === 1 ? 'Play' : 'Plays'}]</p>
		</div>
	{:else}
		<p class="py-6 mb-0">No tracks played this week.</p>
	{/each}
</div>
