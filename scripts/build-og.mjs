#!/usr/bin/env node
// Genera og.png (1200x630), l'anteprima mostrata quando il link del sito viene condiviso
// (LinkedIn, Slack, iMessage). index.html la referenzia in og:image e twitter:image.
// Il testo qui sotto è l'unica copia fuori da index.html: se cambia l'eyebrow o il claim
// del sito, va aggiornato qui e rigenerato con `npm run build:og`.
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Stesso grafo dell'hero: [x, y, tipo, stato]. p = persona (quadrato), a = agente (cerchio).
const nodes = [
  [28, 125, 'p', 'done'], [118, 50, 'a', 'done'], [118, 125, 'a', 'done'], [118, 200, 'a', 'claimed'],
  [214, 88, 'a', 'claimed'], [214, 163, 'p', 'wait'], [312, 125, 'a', 'wait'],
];
const edges = [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [2, 5], [3, 5], [4, 6], [5, 6]];
const fill = { done: '#0A0A0A', claimed: '#FCE9EB', wait: '#FFFFFF' };
const stroke = { done: '#0A0A0A', claimed: '#D11A2A', wait: '#A6A6A6' };

const svg = [
  ...edges.map(([a, b]) => {
    const on = nodes[a][3] === 'done';
    return `<line x1="${nodes[a][0]}" y1="${nodes[a][1]}" x2="${nodes[b][0]}" y2="${nodes[b][1]}" stroke="${on ? '#0A0A0A' : '#D0D0D0'}" stroke-width="1.2"/>`;
  }),
  ...nodes.map(([x, y, kind, st]) => (kind === 'p'
    ? `<rect x="${x - 9}" y="${y - 9}" width="18" height="18" fill="${fill[st]}" stroke="${stroke[st]}" stroke-width="2"/>`
    : `<circle cx="${x}" cy="${y}" r="10" fill="${fill[st]}" stroke="${stroke[st]}" stroke-width="2"/>`)),
].join('');

const html = `<!doctype html>
<html lang="it"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; background: #FFFFFF; color: #0A0A0A; font-family: 'Geist', sans-serif;
         display: grid; grid-template-columns: 1fr 380px; align-items: center; gap: 40px; padding: 70px 80px;
         border-top: 10px solid #D11A2A; }
  .eye { font-family: 'JetBrains Mono', monospace; font-size: 19px; letter-spacing: 0.18em; text-transform: uppercase; color: #D11A2A; margin-bottom: 26px; }
  h1 { font-size: 124px; line-height: 0.92; font-weight: 800; letter-spacing: -0.045em; }
  h1 span { color: #D11A2A; }
  p { font-size: 31px; line-height: 1.32; color: #3A3A3A; margin-top: 34px; max-width: 620px; }
  .url { font-family: 'JetBrains Mono', monospace; font-size: 18px; letter-spacing: 0.08em; color: #6B6B6B; margin-top: 38px; }
  svg { width: 100%; height: auto; overflow: visible; }
</style></head>
<body>
  <div>
    <div class="eye">Sistemi agentici · Software engineering</div>
    <h1>Cristiano<br><span>Cavo</span></h1>
    <p>Progetto e costruisco sistemi agentici che reggono il lavoro vero.</p>
    <div class="url">cristiano-cavo.vercel.app</div>
  </div>
  <svg viewBox="0 0 340 250" xmlns="http://www.w3.org/2000/svg">${svg}</svg>
</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(repoRoot, 'og.png');
  await page.screenshot({ path: out });
  console.log(`✓ ${out}`);
} finally {
  await browser.close();
}
