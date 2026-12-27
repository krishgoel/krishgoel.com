import toptracks from '$lib/data/toptracks.json'
import { getLatestTrack } from '$lib/server/listenbrainz'
import type { TopTrack } from '$lib/types'

export async function load({ fetch }) {
	return {
		track: await getLatestTrack(fetch),
		topTracks: toptracks.tracks as TopTrack[]
	}
}
