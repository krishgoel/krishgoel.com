/**
 * Spotify Web API calls for the site owner's account. The refresh token comes from
 * scripts/spotify-login.js and expires 180 days after that login.
 * @param {Record<string, string | undefined>} env
 */
export async function spotifyClient(env) {
	const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN } = env
	if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET || !SPOTIFY_REFRESH_TOKEN) {
		throw new Error('Spotify environment variables are not set')
	}
	const { access_token } = await requestToken(SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, {
		grant_type: 'refresh_token',
		refresh_token: SPOTIFY_REFRESH_TOKEN
	})

	/**
	 * Null when Spotify has nothing to return, such as when nothing is playing.
	 * @param {string} path
	 * @returns {Promise<any>}
	 */
	return async function get(path) {
		const response = await fetch(`https://api.spotify.com/v1/me/${path}`, {
			headers: { Authorization: `Bearer ${access_token}` },
			signal: AbortSignal.timeout(8_000)
		})
		if (response.status === 204) return null
		if (!response.ok) throw new Error(`Spotify API ${response.status} for ${path}`)
		return response.json()
	}
}

/**
 * @param {string} clientId
 * @param {string} clientSecret
 * @param {Record<string, string>} params
 */
export async function requestToken(clientId, clientSecret, params) {
	const response = await fetch('https://accounts.spotify.com/api/token', {
		method: 'POST',
		headers: { Authorization: `Basic ${btoa(`${clientId}:${clientSecret}`)}` },
		body: new URLSearchParams(params),
		signal: AbortSignal.timeout(8_000)
	})
	if (!response.ok) {
		throw new Error(`Spotify login failed (${response.status}): ${await response.text()}. If it says invalid_grant, run scripts/spotify-login.js again.`)
	}
	return response.json()
}
