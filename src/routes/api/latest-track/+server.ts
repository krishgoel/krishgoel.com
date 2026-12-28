import { getListens } from '$lib/server/listenbrainz'
import type { LatestTrack } from '$lib/types'
import { json } from '@sveltejs/kit'
import type { Config } from '@sveltejs/adapter-vercel'

// Vercel answers from its cache and refreshes it in the background at most once a minute, so
// visitors don't wait for ListenBrainz. If a refresh fails, the previous answer stays cached.
export const config: Config = { isr: { expiration: 60 }, maxDuration: 60 }

export const GET = async () => {
	const [playing] = await getListens('playing-now')
	const [listen] = playing ? [playing] : await getListens('listens?count=1')
	if (!listen) return json(null)

	const { track_name, artist_name, release_name } = listen.track_metadata
	const track: LatestTrack = {
		name: track_name,
		artist: artist_name,
		album: release_name ?? '',
		nowPlaying: Boolean(playing),
		checkedAt: Date.now()
	}
	return json(track)
}
