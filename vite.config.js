import { readFileSync, readdirSync } from 'node:fs';
import { pages } from './src/pages.js';


const documents = {
  name: 'portfolio-pages',
  configureServer(server) {
    server.middlewares.use((req,res,next) => {
      const path = req.url.split('?')[0];
      if (!/^\/(work\/|career\/|llms.txt|sitemap.xml)/.test(path)) return next();
      const page = pages().get(path);
      if (!page) return next();
      res.setHeader('Content-Type', (path.endsWith('.xml') ? 'application/xml' : path.endsWith('.txt') ? 'text/plain' : 'text/html') + ';charset=utf-8');
      res.end(page);
    });
  },
  generateBundle() {
    // Ship the runtime artwork only. Keep source alternatives available locally.
    const unused = new Set(['rengoku.png', 'rengoku.webp', 'projects/white-panda-display.webp',
      ...['laptop','listening','phone','present','sketch','welcome'].map(n => 'govind/' + n + '.webp')]);
    for (const file of readdirSync('public', {recursive:true, withFileTypes:true})) {
      if (!file.isFile()) continue;
      const fileName = path.relative('public', path.join(file.parentPath,file.name)).split(path.sep).join('/');
      if (fileName === '_redirects') {
        const lines = readFileSync('public/_redirects', 'utf8').split(/\r?\n/);
        lines.forEach((line, index) => {
          const rule = line.trim();
          if (rule && !rule.startsWith('#') && !/^\/(?!\/)/.test(rule)) {
            this.error(`public/_redirects line ${index + 1} must start with a relative path. Use Cloudflare Rules for hostname redirects.`);
          }
        });
      }
      if (!unused.has(fileName)) this.emitFile({type:'asset',fileName,source:readFileSync('public/' + fileName)});
    }
    for (const [path, source] of pages()) {
      const fileName = path.slice(1) + (path.endsWith('/') ? 'index.html' : '');
      this.emitFile({ type:'asset', fileName, source });
    }

  },
};
import path from 'node:path';
import { defineConfig } from 'vite';
import { SLOTS } from './src/render.js';

// Project and service text goes into the HTML at build time, so search engines see it without JavaScript.
const content = {
  name: 'portfolio-content',
  transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/<!--(\w+)-->/g, (m, key) => (SLOTS[key] ? SLOTS[key]() : m)) },
};

// The opening ring shows real progress. A normal script tag cannot report its download, so the built page fetches
// the site code itself, sets --load as bytes arrive, then runs it from the browser cache.
const progress = {
  name: 'loading-progress',
  transformIndexHtml: {
    order: 'post',
    handler: (html, { bundle }) => {
      if (!bundle) return html; // dev server: normal script tag
      const tag = html.match(/<script type="module" crossorigin src="\.\/(assets\/[^"]+)"><\/script>/);
      if (!tag) throw new Error('loading-progress: script tag not found');
      const total = Buffer.byteLength(bundle[tag[1]].code);
      // The download starts at once. The module script waits for the page and styles, as every module script does.
      return html.replace(tag[0], `<script>
    window.__code = (async () => {
      const reader = (await fetch('./${tag[1]}', {priority:'high'})).body.getReader();
      for (let got = 0, part; !(part = await reader.read()).done;) document.documentElement.style.setProperty('--load', Math.min(1, (got += part.value.length) / ${total}) * 0.8);
    })().catch(() => {}); // no progress to show: the import below still loads the site
  </script>
  <script type="module">
    await window.__code;
    if (document.documentElement.classList.contains('js')) import('./${tag[1]}').catch((e) => { console.error(e); window.openBasic(); }); // open the doors on the plain page
  </script>`);
    },
  },
};

export default defineConfig({
  appType: 'mpa',
  server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/Helper Assets/**', '**/govindvyas.com-audit/**'] } },
  base: './',
  plugins: [content, progress, documents],
  build: { copyPublicDir:false, target: 'es2022', chunkSizeWarningLimit: 900 },
});
