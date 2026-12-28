# Govind Vyas portfolio

The production build contains a Three.js castle, eight Skills cards, nine projects, printable career history, a project directory and a procedural guide. The guide matches questions locally. Spoken replies are opt-in. Browser speech recognition may use the browser vendor’s services.

## Run and test

Use Node 24 with npm and Chrome. Install dependencies with `npm ci`, run `npm run dev` for editing, and use `npm run build` followed by `npm run preview` to check the production build. Set CHROME to the browser executable if it differs from the default Windows installation.

Run `npm test` for a production build, guide and geometry checks, generated pages, navigation, draft destinations, progressive images, rendering and throttled loading. Run `node tests/run.mjs release images` after building to check a subset. Real phone, screen reader, graphics hardware and signed-out link checks remain useful.

## Editing

- Update projects, experience, services and contact channels in `src/content.js`. Review related guide replies in `src/answers.js`. Use verified dates and publishable outcomes.
- Keep full-resolution artwork in `public/projects` and poses in `public/govind`. Run `npm run thumbnails` after changing them or `public/og.jpg`. The process generates WebP previews and the legacy PNG share image. Use unique filenames across both image folders.
- The contact form constructs a local draft. WhatsApp and email open only when the visitor selects the relevant link. No booking, transmission or delivery is confirmed by this website.
- The optional portfolio:action browser events contain only action names and known identifiers. No analytics service is connected.

## Release

### Gemini guide on Cloudflare Workers

The repository's `wrangler.jsonc` configures `me-3d` to serve the built site and the same-origin `/api/guide` endpoint. For Workers Builds, use `npm run build` and `npx wrangler deploy`. Deploy from the repository root so Wrangler includes the Worker alongside the assets.

In Cloudflare, open **Workers & Pages → me-3d → Settings → Variables and Secrets**. Add a **Secret** named `GEMINI_API_KEY` using a [Gemini API key from Google AI Studio](https://aistudio.google.com/apikey). Save and deploy. For local testing, put `GEMINI_API_KEY=your-key` in the ignored root `.dev.vars` file and run `npm run build` followed by `npx wrangler dev`. Vite preview serves the static site, so use Wrangler to test the Gemini endpoint.

In the guide, enable **Gemini conversation** and optionally **Voice**. The guide sends the current question and the last three exchanges to Gemini. The existing browser voice reads replies and animates the guide. The Worker defaults to Gemini 3.5 Flash-Lite and accepts a `GEMINI_MODEL` variable to override it. The built-in guide remains available if the key is missing, a request times out or the rate limit is reached.

Publish only `dist/` at the root of govindvyas.com. Keep source archives, test logs and audit evidence private. The deploy target must support directory indexes and real 404s. Preserve the previous build for rollback. The included `_headers` file requires a compatible host. Review the report-only content policy and HTTPS coverage before enabling enforcement or HSTS.

Cloudflare Workers requires path-only sources in `_redirects`. Configure the [www redirect in Cloudflare Rules](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/) after confirming proxied DNS and TLS for www. Match only the hostname `www.govindvyas.com` and use the dynamic target `concat("https://govindvyas.com", http.request.uri.path)` with status 301 and query preservation enabled. Verify that both HTTP and HTTPS requests to www retain paths and queries and the apex does not redirect to itself.

Check /robots.txt, /sitemap.xml, /llms.txt, both share images and all canonical pages on the deployed domain. Validate the generated structured data, confirm Search Console ownership and submit the sitemap. Review rights to the guide, employer material, logos, artwork and screenshots before publication. Confirm current employment and availability separately before making any present-tense claim.
