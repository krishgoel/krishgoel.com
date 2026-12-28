<script lang="ts">
	import { onMount } from 'svelte'
	import { getLatestTrack } from '$lib/listenbrainz'
	import type { ListeningTrack } from '$lib/types'

	export let headingClass = ''
	export let detailsClass = ''

	const refreshMs = 30_000

	// undefined until ListenBrainz first answers, which can take over 10s.
	let track: ListeningTrack | null | undefined

	onMount(() => {
		let timer: ReturnType<typeof setTimeout>
		let stopped = false

		async function refresh() {
			if (!document.hidden) {
				// A failed refresh keeps whatever is already on screen.
				track = (await getLatestTrack(fetch)) ?? track ?? null
			}
			if (!stopped) {
				timer = setTimeout(refresh, refreshMs)
			}
		}
		refresh()

		return () => {
			stopped = true
			clearTimeout(timer)
		}
	})
</script>

{#if track === undefined}
	<p>Loading my listening habits...</p>
	<h2 class={headingClass}>Loading...</h2>
	<p class={detailsClass}>Loading...</p>
{:else}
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
