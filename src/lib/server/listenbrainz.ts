import config from '$lib/data/listenbrainz.json'
import type { ListeningTrack } from '$lib/types'

const userUrl = `https://api.listenbrainz.org/1/user/${encodeURIComponent(config.username)}`

interface ListensResponse {
	payload: {
		listens: {
			track_metadata: {
				track_name: string
				artist_name: string
				release_name?: string
			}
		}[]
	}
}

async function fetchFirstListen(path: string, fetchFn: typeof fetch) {
	const response = await fetchFn(`${userUrl}/${path}`, { signal: AbortSignal.timeout(3000) })
	if (!response.ok) {
		throw new Error(`ListenBrainz API ${response.status} for ${path}`)
	}
	const { payload } = (await response.json()) as ListensResponse
	return payload.listens[0]?.track_metadata
}

/** The track playing right now, or else the most recent one. Null if there is neither. */
export async function getLatestTrack(fetchFn: typeof fetch): Promise<ListeningTrack | null> {
	try {
		const playing = await fetchFirstListen('playing-now', fetchFn)
		const track = playing ?? (await fetchFirstListen('listens?count=1', fetchFn))
		if (!track) {
			return null
		}
		return {
			name: track.track_name,
			artist: track.artist_name,
			album: track.release_name ?? '',
			nowPlaying: Boolean(playing)
		}
	} catch (error) {
		console.error('Error fetching the latest track:', error)
		return null
	}
}
