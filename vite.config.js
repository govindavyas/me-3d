import { readFileSync, readdirSync } from 'node:fs';
import { pages } from './src/pages.js';


const documents = {
  name: 'portfolio-pages',
  configureServer(server) {
    server.middlewares.use((req,res,next) => {
      const path = req.url.split('?')[0];
      if (!/^\/(?:work\/|career\/$|about\/$|privacy\/$|terms\/$|llms\.txt$|sitemap\.xml$)/.test(path)) return next();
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
      if (unused.has(fileName)) continue;
      const source = fileName === '404.html'
        ? readFileSync('public/404.html', 'utf8').replace('<!--googleTagManager-->', SLOTS.googleTagManager())
        : readFileSync('public/' + fileName);
      this.emitFile({type:'asset',fileName,source});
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

// Stream the interactive entry and, when enabled, the separate 3D scene for the opening ring.
const progress = {
  name: 'loading-progress',
  transformIndexHtml: {
    order: 'post',
    handler: (html, { bundle }) => {
      if (!bundle) return html; // dev server: normal script tag
      const tag = html.match(/<script type="module" crossorigin src="\.\/(assets\/[^"]+)"><\/script>/);
      if (!tag) throw new Error('loading-progress: script tag not found');
      const castle = Object.values(bundle).find(chunk => chunk.type === 'chunk' && chunk.facadeModuleId?.endsWith('/src/journey.js'));
      if (!castle) throw new Error('loading-progress: castle chunk not found');
      const collectImports = (file, files) => {
        const chunk = bundle[file];
        if (files.has(file) || chunk?.type !== 'chunk') return;
        files.add(file);
        for (const imported of chunk.imports) collectImports(imported, files);
      };
      const entryFiles = new Set();
      const castleFiles = new Set();
      collectImports(tag[1], entryFiles);
      collectImports(castle.fileName, castleFiles);
      for (const file of entryFiles) castleFiles.delete(file);
      const bytes = files => [...files].reduce((size, file) => size + Buffer.byteLength(bundle[file].code), 0);
      return html.replace(tag[0], `<script>
    (() => {
      const withCastle = document.documentElement.classList.contains('js');
      const total = ${bytes(entryFiles)} + (withCastle ? ${bytes(castleFiles)} : 0);
      let received = 0;
      const stream = async (url, priority) => {
        const response = await fetch(url, { priority });
        if (!response.ok || !response.body) return;
        const reader = response.body.getReader();
        for (let part; !(part = await reader.read()).done;) {
          received += part.value.length;
          document.documentElement.style.setProperty('--load', Math.min(1, received / total) * 0.8);
        }
      };
      const download = (files, priority) => Promise.all(files.map(file => stream('./' + file, priority).catch(() => {})));
      window.entryDownload = download(${JSON.stringify([...entryFiles])}, 'auto');
      if (withCastle) window.castleDownload = download(${JSON.stringify([...castleFiles])}, 'low');
    })();
  </script>
  <script type="module">
    await window.entryDownload;
    if (!window.portfolioFallback) import('./${tag[1]}').catch((e) => { console.error(e); window.openBasic(); });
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
