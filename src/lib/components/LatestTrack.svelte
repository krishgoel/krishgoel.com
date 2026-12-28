<script lang="ts">
	import { onMount } from 'svelte'
	import type { LatestTrack } from '$lib/types'

	let className = ''
	export { className as class }

	let track: LatestTrack | null = null
	let loading = true

	// The answer can be from an earlier visit, so only trust "now playing" for a few minutes.
	$: nowPlaying = track?.nowPlaying && Date.now() - track.checkedAt < 5 * 60_000

	onMount(() => {
		// Asks this site's cached endpoint, so it's quick and doesn't reach Spotify each time.
		async function refresh() {
			if (document.hidden) return
			try {
				const response = await fetch('/api/latest-track')
				if (response.ok) track = await response.json()
			} catch {
				// Keep what's on screen and try again next time.
			}
			loading = false
		}

		refresh()
		const timer = setInterval(refresh, 30_000)
		document.addEventListener('visibilitychange', refresh)
		return () => {
			clearInterval(timer)
			document.removeEventListener('visibilitychange', refresh)
		}
	})
</script>

{#if nowPlaying}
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
<!-- Cover above the text on phones, beside it from md up. -->
<div class="flex flex-col items-start gap-4 md:flex-row md:items-center {className}">
	{#if track?.image}
		<a href={track.url} target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true" class="shrink-0">
			<img src={track.image} alt="" width="64" height="64" class="w-32 h-32 md:w-16 md:h-16 rounded" />
		</a>
	{:else}
		<div class="shrink-0 w-32 h-32 md:w-16 md:h-16 rounded bg-zinc-900/10" />
	{/if}
	<div class="min-w-0">
		<h3 class="my-0">
			{#if track?.url}
				<a href={track.url} target="_blank" rel="noopener noreferrer">{track.name}</a>
			{:else}
				{track?.name ?? (loading ? 'Loading...' : 'No track available')}
			{/if}
		</h3>
		<p class="mt-1 mb-0">
			{#if track}
				<span class="md:hidden"
					>{#if track.album}from <strong>{track.album}</strong>{/if} by</span
				>
				<strong>{track.artist}</strong>
			{:else}
				&nbsp;
			{/if}
		</p>
	</div>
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
