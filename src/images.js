// Decode separately so the frame never drops its current image during a download.
const preview = path => './thumbs/' + path.split('/').pop();
const queue = new Map();
let running = false, started = false;
const decoded = async (src, priority) => {
  const img = new Image();
  img.decoding = 'async';
  img.fetchPriority = priority;
  img.src = src;
  await img.decode();
  return img;
};

async function drain() {
  if (running || !started || document.hidden) return;
  running = true;
  while (queue.size && !document.hidden) {
    const [path, apply] = queue.entries().next().value;
    queue.delete(path);
    try {
      const full = await decoded(path, 'low');
      await new Promise(resolve => requestAnimationFrame(resolve));
      apply(full);
    } catch { /* Keep the decoded preview on network failure. */ }
  }
  running = false;
}
document.addEventListener('visibilitychange', drain);
export function startImages() {
  started = true;
  drain();
}

export function progressive(path, apply, urgent = false, previewPriority = 'low') {
  let complete = false;
  const upgrade = img => { complete = true; apply(img); };
  const loadNow = () => {
    queue.delete(path);
    decoded(path, 'high').then(upgrade).catch(() => {});
  };
  decoded(preview(path), previewPriority).then(img => {
    if (!complete) apply(img);
  }).catch(loadNow);
  if (urgent) loadNow();
  else { queue.set(path, upgrade); drain(); }
  return () => { if (!complete && queue.has(path)) loadNow(); };
}
export function showImage(el, path) {
  el.dataset.full = path;
  el.src = preview(path);
  decoded(path, 'high').then(img => {
    if (el.dataset.full === path) el.src = img.src;
  }).catch(() => {});
}
export function observeImages(flat) {
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      const path = target.dataset.full;
      decoded(path,'low').then(img => { target.src = img.src; }).catch(() => {});
    }
  }, {rootMargin:'120% 100%'});
  document.querySelectorAll('img[data-full]').forEach(el => {
    if (flat || !el.matches('.flat-only,.work-display')) observer.observe(el);
  });
}
