<script lang="ts">
	import config from '$lib/data/listenbrainz.json'
	import type { PageData } from './$types'
	export let data: PageData
	const { username } = config
</script>

<h1>Top Tracks from this week</h1>
<p class="mb-4">Sourced daily from <a aria-label="My ListenBrainz" href="https://listenbrainz.org/user/{username}" target="_blank" class="svelte-1fnyxa0">ListenBrainz ></a></p>

<div class="card rounded-lg py-6 md:px-12 px-6 mb-8">
	{#await data.track}
		<p>Loading my listening habits...</p>
		<h2>Loading...</h2>
		<p class="mb-0">Loading...</p>
	{:then data}
		{#if data}
			{#if data.nowPlaying}
				<div class="flex items-baseline">
					<div class="music-animation mr-2 ml-1">
						<span class="bg-zinc-900" />
						<span class="bg-zinc-900" />
						<span class="bg-zinc-900" />
					</div>
					<p class="mb-2">Currently listening to</p>
				</div>
			{:else}
				<p class="mb-2">Last listened to</p>
			{/if}
			<h2 class="mt-0">{data.name}</h2>
			<p>
				{#if data.album}from <strong>{data.album}</strong>{/if}
				by <strong>{data.artist}</strong>
			</p>
		{:else}
			<p class="mb-2">Last listened to</p>
			<h2 class="mt-0">No track available</h2>
		{/if}
	{:catch error}
		<p>This section is supposed to display my recent listening habits</p>
		<h2>But</h2>
		<p class="mb-0">the API it relies on crashed. {error}</p>
	{/await}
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

<style>
	.music-animation {
		position: relative;
		display: flex;
		justify-content: space-between;
		width: 13px;
		height: 13px;
	}
	.music-animation span {
		width: 3px;
		height: 100%;
		border-radius: 3px;
		transform-origin: bottom;
		animation: playing 3s ease infinite alternate;
	}
	@keyframes playing {
		10% {
			transform: scaleY(0.3);
		}

		30% {
			transform: scaleY(1);
		}

		60% {
			transform: scaleY(0.5);
		}

		80% {
			transform: scaleY(0.75);
		}

		100% {
			transform: scaleY(0.6);
		}
	}
	.music-animation span:nth-of-type(2) {
		animation-delay: -2s;
	}

	.music-animation span:nth-of-type(3) {
		animation-delay: -3.5s;
	}
</style>
