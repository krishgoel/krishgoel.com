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
	const response = await fetchFn(`${userUrl}/${path}`, { signal: AbortSignal.timeout(25_000) })
	if (!response.ok) {
		throw new Error(`ListenBrainz API ${response.status} for ${path}`)
	}
	const { payload } = (await response.json()) as ListensResponse
	return payload.listens[0]?.track_metadata
}

/**
 * The track playing right now, or else the most recent one. Null if there is neither.
 * ListenBrainz can take over 10s to answer, so return this promise from `load` without awaiting
 * it, which streams the result in after the page has rendered.
 */
export async function getLatestTrack(fetchFn: typeof fetch): Promise<ListeningTrack | null> {
	const [playing, latest] = await Promise.all(
		['playing-now', 'listens?count=1'].map((path) =>
			fetchFirstListen(path, fetchFn).catch((error) => {
				console.error('Error fetching from ListenBrainz:', error)
				return undefined
			})
		)
	)
	const track = playing ?? latest
	if (!track) {
		return null
	}
	return {
		name: track.track_name,
		artist: track.artist_name,
		album: track.release_name ?? '',
		nowPlaying: Boolean(playing)
	}
}
