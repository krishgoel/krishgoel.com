<script lang="ts">
	import { onMount } from 'svelte'
	import toptracks from '$lib/data/toptracks.json'
	import { getLatestTrack } from '$lib/listenbrainz'
	import type { ListeningTrack } from '$lib/types'

	export let headingClass = ''
	export let detailsClass = ''

	// ListenBrainz can take over 10s to answer, so show the last synced track until it does.
	const synced = toptracks.lastTrack as Omit<ListeningTrack, 'nowPlaying'> | null
	let track: ListeningTrack | null = synced && { ...synced, nowPlaying: false }

	onMount(async () => {
		track = (await getLatestTrack(fetch)) ?? track
	})
</script>

{#if track?.nowPlaying}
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
<h2 class={headingClass}>{track?.name ?? 'No track available'}</h2>
{#if track}
	<p class={detailsClass}>
		{#if track.album}from <strong>{track.album}</strong>{/if}
		by <strong>{track.artist}</strong>
	</p>
{/if}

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
