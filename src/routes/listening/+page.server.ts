import toptracks from '$lib/data/toptracks.json'
import type { TopTrack } from '$lib/types'

export function load() {
	return {
		topTracks: toptracks.tracks as TopTrack[]
	}
}
