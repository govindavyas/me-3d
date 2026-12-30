# Govind Vyas portfolio

The production build contains a Three.js castle, eight Skills cards, nine projects, printable career history, a project directory and a procedural guide. The guide matches questions locally. Spoken replies are opt-in. Browser speech recognition may use the browser vendor’s services.

## Run and test

Use Node 24 with npm and Chrome. Install dependencies with `npm ci`, run `npm run dev` for editing, and use `npm run build` followed by `npm run preview` to check the production build. Set CHROME to the browser executable if it differs from the default Windows installation.

Run `npm test` for a production build, guide and geometry checks, generated pages, navigation, draft destinations, progressive images, rendering and throttled loading. Run `node tests/run.mjs release images` after building to check a subset. Real phone, screen reader, graphics hardware and signed-out link checks remain useful.

## Editing

- Update projects, experience, services and contact channels in `src/content.js`. Full case-study copy is in `src/case-studies.js`, and the shared templates in `src/pages.js` and `src/render.js` generate the metadata, breadcrumbs, footer links, sitemap and `llms.txt`. Set the route’s `lastmod` when its visible content changes. The shared revision date records the December 2026 rewrite. Use a verified publication date before marking a project page up as an Article.
- Keep full-resolution artwork in `public/projects` and poses in `public/govind`. Run `npm run thumbnails` after changing them or `public/og.jpg`. The process generates WebP previews and the legacy PNG share image. Use unique filenames across both image folders.
- The contact form constructs a local draft. WhatsApp and email open only when the visitor selects the relevant link. No booking, transmission or delivery is confirmed by this website.
- The site loads Google Tag Manager container `GTM-MKB7VNXF`. The optional `portfolio:action` browser events contain only action names and known identifiers. GA4 collection depends on the tags published in the container.

## Release

### Gemini guide on Cloudflare Workers

The repository's `wrangler.jsonc` configures `me-3d` to serve the built site and the same-origin `/api/guide` endpoint. For Workers Builds, use `npm run build` and `npx wrangler deploy`. Deploy from the repository root so Wrangler includes the Worker alongside the assets.

In Cloudflare, open **Workers & Pages → me-3d → Settings → Variables and Secrets**. Add a **Secret** named `GEMINI_API_KEY` using a [Gemini API key from Google AI Studio](https://aistudio.google.com/apikey). Save and deploy. For local testing, put `GEMINI_API_KEY=your-key` in the ignored root `.dev.vars` file and run `npm run build` followed by `npx wrangler dev`. Vite preview serves the static site, so use Wrangler to test the Gemini endpoint.

In the guide, enable **Gemini conversation** and optionally **Voice**. The guide sends the current question and the last three exchanges to Gemini. The existing browser voice reads replies and animates the guide. The Worker defaults to Gemini 3.5 Flash-Lite and accepts a `GEMINI_MODEL` variable to override it. The built-in guide remains available if the key is missing, a request times out or the rate limit is reached.

Publish only `dist/` at the root of govindvyas.com. Keep source archives, test logs and audit evidence private. The deploy target must support directory indexes and real 404s. Preserve the previous build for rollback. The `_headers` file sets HSTS, enforces the structural CSP directives, and keeps the broader resource policy in report-only mode. Verify HTTPS coverage for all active subdomains before releasing the HSTS header.

The Worker runs before static assets and redirects both protocols on `www.govindvyas.com` and HTTP on `govindvyas.com` to the HTTPS apex with status 301. It passes canonical requests to Cloudflare’s static asset binding. Cloudflare needs proxied DNS and TLS coverage on `www` for HTTPS requests to reach the redirect. For a zone-level redirect, use this filter in [Cloudflare Single Redirects](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/create-dashboard/):

```text
(http.host eq "www.govindvyas.com") or (http.host eq "govindvyas.com" and not ssl)
```

Set the dynamic target to `concat("https://govindvyas.com", http.request.uri.path)`, status 301, and enable query preservation. Verify both host variants and both protocols with a deep path and query. Check the canonical homepage and résumé TTFB and the `CF-Cache-Status` of static assets after publishing. Fingerprinted Vite assets can stay in browser cache for one year, and stable public image URLs revalidate after one day.

Check /robots.txt, /sitemap.xml, /llms.txt, both share images and all canonical pages on the deployed domain. Validate the generated structured data, confirm Search Console ownership and submit the sitemap. Review rights to the guide, employer material, logos, artwork and screenshots before publication. Confirm current employment and availability separately before making any present-tense claim.
