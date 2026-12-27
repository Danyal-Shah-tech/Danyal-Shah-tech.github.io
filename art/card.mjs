// Makes the picture that shows when someone shares the link, and the PNG icons. Run it against a built site:
//   npm run build && npm run preview &   then   node art/card.mjs
import fs from 'node:fs';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
await page.goto(process.env.SITE ?? 'http://127.0.0.1:4321/', { waitUntil: 'networkidle' });
await page.addStyleTag({ content: '.top nav, .top .btn, .hero .row, .hint { visibility: hidden } .hero-text { margin-top: 6px }' });
await page.waitForTimeout(500);
await sharp(await page.screenshot())
  .resize(1200, 630)
  .png({ palette: true, quality: 92 })
  .toFile('public/og.png');
await browser.close();

const logo = fs.readFileSync('public/favicon.svg');
await sharp(logo, { density: 900 })
  .resize(140, 140)
  .extend({ top: 20, bottom: 20, left: 20, right: 20, background: '#e8ecef' })
  .flatten({ background: '#e8ecef' })
  .png()
  .toFile('public/apple-touch-icon.png');
