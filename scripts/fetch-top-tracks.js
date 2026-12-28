import fs from 'node:fs'
import { spotifyClient } from '../src/lib/server/spotify.js'

const get = await spotifyClient(process.env)
// short_term is Spotify's shortest range: about the last 4 weeks.
const { items } = await get('top/tracks?time_range=short_term&limit=5')
const tracks = items.map((track) => ({
	name: track.name,
	artist: track.artists.map((artist) => artist.name).join(', '),
	url: track.external_urls.spotify,
	// Covers come largest first. The middle one (300px) stays sharp on high-density screens.
	image: (track.album.images[1] ?? track.album.images[0])?.url ?? ''
}))

fs.writeFileSync('src/lib/data/toptracks.json', JSON.stringify({ tracks }, null, '\t') + '\n')
console.log(`Saved ${tracks.length} top tracks.`)
