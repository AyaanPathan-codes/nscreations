import { handleEnquiry } from './enquiry.js'

// Cloudflare runs this for /api/* (see wrangler.jsonc). Everything else is the website itself.
export default {
  fetch(request, env, ctx) {
    if (new URL(request.url).pathname === '/api/enquiry') return handleEnquiry(request, env, ctx)
    return env.ASSETS.fetch(request)
  },
}
