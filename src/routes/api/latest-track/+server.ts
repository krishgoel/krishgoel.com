import { env } from '$env/dynamic/private'
import { spotifyClient } from '$lib/server/spotify'
import type { LatestTrack } from '$lib/types'
import { json } from '@sveltejs/kit'

export const GET = async ({ setHeaders }) => {
	// Vercel shares one answer between visitors for 15s, then waits for a fresh one, so nobody is
	// handed an old track.
	setHeaders({ 'cache-control': 'public, max-age=0, s-maxage=15' })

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
		// Local files have neither a link nor a cover.
		url: item.external_urls?.spotify ?? '',
		image: (item.album?.images[1] ?? item.album?.images[0])?.url ?? '',
		nowPlaying,
		checkedAt: Date.now()
	}
	return json(track)
}
