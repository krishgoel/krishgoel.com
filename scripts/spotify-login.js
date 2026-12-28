// One-time Spotify login, needed again every 180 days. Writes the refresh token to .env.
// Needs SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET, and the redirect URI added to the Spotify app.
import { execFile } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import { requestToken } from '../src/lib/server/spotify.js'

const { SPOTIFY_CLIENT_ID: clientId, SPOTIFY_CLIENT_SECRET: clientSecret } = process.env
const redirectUri = process.env.SPOTIFY_REDIRECT_URI ?? 'http://127.0.0.1:8080/callback'
if (!clientId || !clientSecret) {
	throw new Error('Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET')
}

const state = randomUUID()
const authorizeUrl = `https://accounts.spotify.com/authorize?${new URLSearchParams({
	client_id: clientId,
	response_type: 'code',
	redirect_uri: redirectUri,
	scope: 'user-read-currently-playing user-read-recently-played user-top-read',
	state
})}`
const { hostname, port, pathname } = new URL(redirectUri)

const server = http.createServer(async (request, response) => {
	const url = new URL(request.url ?? '/', redirectUri)
	const code = url.searchParams.get('code')
	if (url.pathname !== pathname || url.searchParams.get('state') !== state || !code) {
		response.writeHead(400).end('Login not completed.')
		return
	}
	const { refresh_token } = await requestToken(clientId, clientSecret, {
		grant_type: 'authorization_code',
		code,
		redirect_uri: redirectUri
	})
	const lines = fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8').split('\n') : []
	const kept = lines.filter((line) => line && !line.startsWith('SPOTIFY_'))
	const added = [`SPOTIFY_CLIENT_ID=${clientId}`, `SPOTIFY_CLIENT_SECRET=${clientSecret}`, `SPOTIFY_REFRESH_TOKEN=${refresh_token}`]
	fs.writeFileSync('.env', [...kept, ...added].join('\n') + '\n', { mode: 0o600 })
	response.end('Done. You can close this tab.')
	console.log('Saved the refresh token to .env.')
	server.close()
})

server.listen(Number(port), hostname, () => {
	console.log(`Open this link and click Agree:\n${authorizeUrl}`)
	if (process.platform === 'darwin') execFile('open', [authorizeUrl])
})
