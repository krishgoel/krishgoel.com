import { env } from '$env/dynamic/private'
import { spotifyClient } from '$lib/server/spotify'
import type { LatestTrack } from '$lib/types'
import { json } from '@sveltejs/kit'
import type { Config } from '@sveltejs/adapter-vercel'

// Vercel answers from its cache and refreshes it in the background at most once a minute.
// If a refresh fails, the previous answer stays cached.
export const config: Config = { isr: { expiration: 60 } }

export const GET = async () => {
	const get = await spotifyClient(env)
	const current = await get('player/currently-playing')
	// There's no item when nothing is playing, or when it's a podcast episode.
	const nowPlaying = Boolean(current?.is_playing && current.item)
	const item = nowPlaying ? current.item : (await get('player/recently-played?limit=1')).items[0]?.track
	if (!item) return json(null)

	const track: LatestTrack = {
		name: item.name,
		artist: item.artists.map((artist: { name: string }) => artist.name).join(', '),
		album: item.album?.name ?? '',
		nowPlaying,
		checkedAt: Date.now()
	}
	return json(track)
}
