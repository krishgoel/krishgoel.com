<script lang="ts">
	import config from '$lib/data/listenbrainz.json'
	import LatestTrack from '$lib/components/LatestTrack.svelte'
	import type { PageData } from './$types'
	export let data: PageData
	const { username } = config

</script>

<h1>Top Tracks from this week</h1>
<p class="mb-4">Sourced daily from <a aria-label="My ListenBrainz" href="https://listenbrainz.org/user/{username}" target="_blank" class="svelte-1fnyxa0">ListenBrainz ></a></p>

<div class="card rounded-lg py-6 md:px-12 px-6 mb-8">
	<LatestTrack headingClass="mt-0" />
</div>

<div class="card rounded-lg py-3 md:px-12 px-6 divide-y divide-[color:var(--rule)]">
	{#await data.topTracks}
		<p>Loading my listening habits...</p>
		<h2>Loading...</h2>
		<p class="mb-0">Loading...</p>
	{:then data}
		{#if data.length === 0}
			<p class="py-6 mb-0">No tracks played this week.</p>
		{:else}
			{#each data as track}
				<div class="py-6">
					<h3>{track.name}</h3>
					<p class="mb-0">by <strong>{track.artist}</strong> [{track.playCount} {track.playCount === 1 ? 'Play' : 'Plays'}]</p>
				</div>
			{/each}
		{/if}
	{:catch error}
		<p>This section is supposed to display my recent listening habits</p>
		<h2>But</h2>
		<p class="mb-0">the API it relies on crashed. {error}</p>
	{/await}
</div>
