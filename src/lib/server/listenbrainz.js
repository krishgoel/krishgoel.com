import https from 'node:https'

const userUrl = 'https://api.listenbrainz.org/1/user/krishgoel'

/**
 * ListenBrainz often takes 8s+ to accept a connection and sometimes drops it. This uses node:https
 * because fetch gives up on connecting after 10s. Calls made one after another share a connection.
 * @param {string} path
 * @returns {Promise<any[]>}
 */
export async function getListens(path, attempts = 3) {
	try {
		return await requestListens(path)
	} catch (error) {
		if (attempts <= 1) throw error
		await new Promise((resolve) => setTimeout(resolve, 2_000))
		return getListens(path, attempts - 1)
	}
}

/**
 * @param {string} path
 * @returns {Promise<any[]>}
 */
function requestListens(path) {
	return new Promise((resolve, reject) => {
		const request = https.get(`${userUrl}/${path}`, { signal: AbortSignal.timeout(20_000) }, async (response) => {
			try {
				let body = ''
				for await (const chunk of response.setEncoding('utf8')) body += chunk
				if (response.statusCode !== 200) throw new Error(`ListenBrainz API ${response.statusCode}: ${body}`)
				resolve(JSON.parse(body).payload.listens)
			} catch (error) {
				reject(error)
			}
		})
		request.on('error', reject)
	})
}
