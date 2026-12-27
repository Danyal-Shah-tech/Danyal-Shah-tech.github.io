// Draws the pipe pictures with a headless browser and saves them as WebP.
//   npm run art                 every picture
//   npm run art hero wheel      only these
//   DRAFT=1 npm run art hero    quick and rough, for trying things out
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const PICTURES = {
  hero: { quality: 84, also: { 'hero-1x': 0.5 } },
  heroSmall: { quality: 82 },
  wheel: { quality: 80 },
  part: { quality: 78, alpha: 88, frames: 10 },
  fitted: { quality: 86 },
  spine: { quality: 92 },
  spineClamp: { quality: 84 },
  spineJoint: { quality: 84 },
  branch: { quality: 84 },
  outlet: { quality: 84 },
  outletSmall: { quality: 82 },
  railStrip: { quality: 92 },
  railJoint: { quality: 84 },
  tag: { quality: 88 },
  tagSmall: { quality: 88 },
  vanish: { quality: 84 },
  dial: { quality: 88 },
};

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'src/assets/pipes');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const server = http.createServer((request, reply) => {
  const file = path.join(root, new URL(request.url, 'http://x').pathname);
  fs.readFile(file, (error, data) => {
    reply.writeHead(error ? 404 : 200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' });
    reply.end(data);
  });
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage();
page.on('pageerror', (error) => console.error(error.message));
await page.goto(`http://127.0.0.1:${server.address().port}/art/index.html`);
await page.evaluate(() => document.fonts.load('700 74px "Sofia Sans"'));

fs.mkdirSync(out, { recursive: true });
const wanted = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PICTURES);
const options = process.env.DRAFT ? { samples: 2, scale: 1 } : {};
for (const name of wanted) {
  const { quality, also = {}, alpha = 90, frames } = PICTURES[name];
  const began = Date.now();
  const url = await page.evaluate(
    async ([scene, settings]) => (await import('/art/scenes.js'))[scene](settings).toDataURL(),
    [name, options],
  );
  const png = Buffer.from(url.split(',')[1], 'base64');
  const { width, height } = await sharp(png).metadata();
  const file = name.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
  // The first frame on its own shows at once; the page fetches the rest when it has a moment.
  if (frames) {
    const first = sharp(png).extract({ left: 0, top: 0, width: width / frames, height });
    await first.webp({ quality, alphaQuality: alpha, effort: 6 }).toFile(path.join(out, `${file}-first.webp`));
  }
  for (const [target, size] of Object.entries({ [file]: 1, ...also })) {
    const info = await sharp(png)
      .resize({ width: Math.round(width * size) })
      .webp({ quality, alphaQuality: alpha, effort: 6, smartSubsample: true })
      .toFile(path.join(out, `${target}.webp`));
    console.log(
      `${target}.webp ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} KB, ${((Date.now() - began) / 1000).toFixed(0)} s`,
    );
  }
}
await browser.close();
server.close();
