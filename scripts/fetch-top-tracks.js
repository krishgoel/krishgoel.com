import fs from 'node:fs'

const { username } = JSON.parse(fs.readFileSync('src/lib/data/listenbrainz.json', 'utf8'))
const listensUrl = `https://api.listenbrainz.org/1/user/${encodeURIComponent(username)}/listens`
const pageSize = 1000
const limit = 5

// ListenBrainz's own "week" stats are calendar weeks, so count the last 7 days from raw listens.
async function fetchListensSince(since) {
	const listens = []
	let latest
	let before = Math.floor(Date.now() / 1000) + 1

	for (;;) {
		const response = await fetch(`${listensUrl}?max_ts=${before}&count=${pageSize}`)
		if (!response.ok) {
			throw new Error(`ListenBrainz API ${response.status}: ${await response.text()}`)
		}
		const page = (await response.json()).payload.listens
		latest ??= page[0]
		listens.push(...page.filter((listen) => listen.listened_at >= since))

		const oldest = page.at(-1)?.listened_at
		if (page.length < pageSize || oldest < since) {
			return { latest, listens }
		}
		before = oldest
	}
}

function rankTracks(listens) {
	const plays = new Map()

	// Listens arrive newest first, so ties rank the most recently played track higher.
	for (const { track_metadata: track } of listens) {
		const key = JSON.stringify([track.artist_name, track.track_name]).toLowerCase()
		const entry = plays.get(key) ?? {
			name: track.track_name,
			artist: track.artist_name,
			playCount: 0
		}
		entry.playCount += 1
		plays.set(key, entry)
	}

	return [...plays.values()].sort((a, b) => b.playCount - a.playCount).slice(0, limit)
}

const weekAgo = Math.floor(Date.now() / 1000) - 7 * 24 * 60 * 60
const { latest, listens } = await fetchListensSince(weekAgo)
const tracks = rankTracks(listens)
const lastTrack = latest
	? {
			name: latest.track_metadata.track_name,
			artist: latest.track_metadata.artist_name,
			album: latest.track_metadata.release_name ?? ''
		}
	: null

fs.writeFileSync('src/lib/data/toptracks.json', JSON.stringify({ lastTrack, tracks }, null, '\t') + '\n')
console.log(`Saved ${tracks.length} top tracks for ${username}.`)
