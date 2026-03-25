/**
 * Cloudflare Pages Function: /api/remove-bg
 * 
 * Proxies image to remove.bg API.
 * API key is stored as a Cloudflare environment variable: REMOVE_BG_API_KEY
 * 
 * No storage - image flows through memory only.
 */
export async function onRequestPost(context) {
  const { request, env } = context

  const apiKey = env.REMOVE_BG_API_KEY
  if (!apiKey) {
    return new Response('Server misconfiguration: missing API key', { status: 500 })
  }

  // Forward the multipart FormData directly to remove.bg
  let formData
  try {
    formData = await request.formData()
  } catch {
    return new Response('Invalid form data', { status: 400 })
  }

  const imageFile = formData.get('image_file')
  if (!imageFile) {
    return new Response('Missing image_file field', { status: 400 })
  }

  // Build new FormData for remove.bg
  const upstream = new FormData()
  upstream.append('image_file', imageFile)
  upstream.append('size', 'auto')

  let res
  try {
    res = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
      },
      body: upstream,
    })
  } catch (err) {
    return new Response(`Failed to reach remove.bg: ${err.message}`, { status: 502 })
  }

  if (!res.ok) {
    const errText = await res.text()
    return new Response(`remove.bg error ${res.status}: ${errText}`, { status: res.status })
  }

  // Stream the PNG back to the client (in memory, no storage)
  const imageData = await res.arrayBuffer()

  return new Response(imageData, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'no-store',
    },
  })
}

// Block non-POST requests
export function onRequestGet() {
  return new Response('Method not allowed', { status: 405 })
}
