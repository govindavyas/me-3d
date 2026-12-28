// Run against a production preview, with the browser in the foreground.
// node tests/motion.mjs http://127.0.0.1:4183 [viewportWidth] [--scroll]
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const [base, width = '1440'] = process.argv.slice(2).filter((arg) => arg !== '--scroll');
const continuous = process.argv.includes('--scroll');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
});
try {
  // Use a cold browser for the first Work → Skills interaction.
  const page = await browser.newPage();
  await page.setViewport({ width: Number(width), height: Number(width) >= 1920 ? 1080 : 900 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(new URL(continuous ? '/?debug' : '/?debug#work', base).href);
  await page.waitForSelector(continuous ? 'html.ready.journey' : 'html.ready.journey #work.in');
  await page.waitForSelector('#intro', { hidden: true });
  const results = await page.evaluate(async (continuous) => {
    const { journey, go, progress } = window.__site;
    const stats = [];
    async function measure(name, step) {
      let start, last;
      const times = [];
      await new Promise((resolve) => {
        function frame(now) {
          start ??= now;
          if (last != null) times.push(now - last);
          last = now;
          if (step(now - start)) requestAnimationFrame(frame);
          else resolve();
        }
        requestAnimationFrame(frame);
      });
      times.sort((a, b) => a - b);
      const { dpr, bloom } = journey.info;
      stats.push({ name, frames: times.length, p95: times[Math.floor(times.length * .95)].toFixed(1),
        max: times.at(-1).toFixed(1), over25: times.filter((t) => t > 25).length, dpr, bloom });
    }
    const scroll = (id, range, duration) => {
      const { offsetTop, offsetHeight } = document.getElementById(id);
      return measure(id, (ms) => {
        scrollTo(0, offsetTop + offsetHeight * range * Math.min(1, ms / duration));
        return ms < duration;
      });
    };
    if (continuous) {
      for (const [id, ms] of [['top', 2500], ['about', 1500], ['hub-1', 1500],
        ['work', 4400], ['hub-2', 1500], ['skills', 3200], ['hub-3', 1500]]) {
        await scroll(id, .999, ms);
      }
      return stats;
    }
    await scroll('work', .8, 3600);
    go('skills');
    await measure('flight', (ms) => journey.flying && ms < 9000);
    if (journey.flying || Math.floor(progress()) !== 5) throw Error('Missed Skills');
    await scroll('skills', .999, 4200);
    await scroll('hub-3', .999, 1800);
    return stats;
  }, continuous);
  console.table(results);
  assert.deepEqual(errors, []);
  assert.ok(results.every((s) => s.dpr === 1 && s.bloom), 'Expected full desktop effects');
} finally {
  await browser.close();
}
