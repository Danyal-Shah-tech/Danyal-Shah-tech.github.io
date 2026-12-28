import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const PAGES = [
  '/',
  '/mohar.html',
  '/purza.html',
  '/teesra.html',
  '/tonos.html',
  '/data-loss.html',
  '/study-sphere.html',
  '/greek-or-english.html',
  '/404.html',
];

/** Where a word is now, and whether it can be seen. */
const words = (page: Page) =>
  page.locator('.words .word').evaluateAll((els) =>
    els.map((el) => {
      const { x, y } = el.getBoundingClientRect();
      return { x: Math.round(x), y: Math.round(y), shown: getComputedStyle(el).opacity !== '0' };
    }),
  );

for (const path of PAGES) {
  test(`${path} is accessible, fits the screen and logs nothing`, async ({ page }) => {
    const trouble: string[] = [];
    page.on('console', (message) => message.type() === 'error' && trouble.push(message.text()));
    page.on('pageerror', (error) => trouble.push(error.message));
    page.on('response', (reply) => reply.status() >= 400 && trouble.push(`${reply.status()} ${reply.url()}`));
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();
    for (const box of await page.locator('details').all()) await box.evaluate((el: HTMLDetailsElement) => (el.open = true));
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    const wide = await page.evaluate(() => {
      scrollTo(200, 0);
      return scrollX;
    });
    expect(wide).toBe(0);
    expect(trouble).toEqual([]);
  });
}

test('every link inside the site leads somewhere', async ({ page, request }) => {
  const seen = new Set<string>();
  for (const path of PAGES.slice(0, -1)) {
    await page.goto(path);
    const here = await page.locator('a[href]').evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).href));
    for (const href of here.filter((h) => h.startsWith('http://127.0.0.1'))) seen.add(href);
  }
  expect(seen.size).toBeGreaterThan(20);
  for (const href of seen) {
    const url = new URL(href);
    expect((await request.get(url.pathname)).status(), href).toBe(200);
    if (!url.hash) continue;
    await page.goto(url.pathname);
    await expect(page.locator(url.hash), href).toHaveCount(1);
  }
});

test('dragging the loose part home starts the words, and the wheel stops them', async ({ page }) => {
  await page.goto('/');
  const part = page.locator('.part');
  await expect(page.locator('.words.ready')).toBeAttached();
  const before = await words(page);
  await page.waitForTimeout(300);
  expect(await words(page)).toEqual(before);

  const box = (await part.boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  // Let go halfway: it falls back.
  await page.mouse.move(x - 40, y + 30, { steps: 4 });
  await page.mouse.up();
  await expect(page.locator('.works')).not.toHaveClass(/done/);
  await expect.poll(async () => Math.round((await part.boundingBox())!.x)).toBe(Math.round(box.x));

  const gap = (await page.locator('.wheel').boundingBox())!;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(gap.x + gap.width * 1.35, gap.y + gap.height * 0.65, { steps: 12 });
  await page.mouse.up();
  await expect(page.locator('.works')).toHaveClass(/done/);
  await expect(page.locator('.hint')).toContainText('It fits');
  await expect.poll(async () => JSON.stringify(await words(page))).not.toBe(JSON.stringify(before));

  await page.getByRole('button', { name: 'Stop the moving words' }).click();
  await expect(page.getByRole('button', { name: 'Start the moving words' })).toBeVisible();
  await page.waitForTimeout(900);
  const still = await words(page);
  await page.waitForTimeout(400);
  expect(await words(page)).toEqual(still);
});

test('the keyboard fits the part too, and focus moves to the wheel', async ({ page }) => {
  await page.goto('/');
  await page.locator('.part').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.works')).toHaveClass(/done/);
  await expect(page.locator('.wheel')).toBeFocused();
});

test('with reduced motion the part fits and nothing moves', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('.part').click();
  await expect(page.locator('.hint')).toHaveText('It fits.');
  const still = await words(page);
  await page.waitForTimeout(400);
  expect(await words(page)).toEqual(still);
});

test('Greek or English? answers as you type', async ({ page }) => {
  await page.goto('/greek-or-english.html');
  const input = page.getByLabel('Type a message');
  await input.scrollIntoViewIfNeeded();
  const answer = page.locator('.answer');
  await expect(answer).toContainText('Greek, 99% sure.');
  await input.fill('see you tomorrow at the office');
  await expect(answer).toContainText('English, 9');
  await expect(page.locator('.letters span')).toHaveCount('see you tomorrow at the office'.length);
  await input.fill('καλημέρα');
  await expect(answer).toContainText('Use Latin letters');
  await input.fill('');
  await expect(answer).toHaveText('Waiting for a message.');
  await page.getByRole('button', { name: '8elw na sou pw kati' }).click();
  await expect(input).toHaveValue('8elw na sou pw kati');
  await expect(answer).toContainText('I want to tell you something');
});

test('it says so when the model cannot be loaded', async ({ page }) => {
  await page.route('**/greek*.json', (route) => route.abort());
  await page.goto('/greek-or-english.html');
  await page.getByLabel('Type a message').scrollIntoViewIfNeeded();
  await expect(page.locator('.answer')).toContainText('didn’t load');
});

test('certificates open, step through and close', async ({ page }) => {
  await page.goto('/#certificates');
  const first = page.locator('.certs a').first();
  await first.click();
  const viewer = page.locator('.viewer');
  await expect(viewer).toBeVisible();
  await expect(viewer.locator('#viewer-title')).toHaveText('Building Generative AI-Powered Applications with Python');
  await page.keyboard.press('ArrowRight');
  await expect(viewer.locator('#viewer-title')).toHaveText('Foundations of Data Science');
  await viewer.getByRole('button', { name: 'Previous' }).click();
  await viewer.getByRole('button', { name: 'Previous' }).click();
  await expect(viewer.locator('#viewer-title')).toHaveText('Distinction Letter, CodeHub Club');
  await expect.poll(() => viewer.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(500);
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
});

test('the form sends a message, and offers an email when it cannot', async ({ page }) => {
  let sent: Record<string, string> = {};
  let works = true;
  await page.route('https://formsubmit.co/**', async (route) => {
    sent = route.request().postDataJSON();
    await (works ? route.fulfill({ json: { success: 'true' } }) : route.fulfill({ status: 500, body: '' }));
  });
  await page.goto('/#contact');
  const fill = async () => {
    await page.getByLabel('Your name').fill('Sara');
    await page.getByLabel('Your email').fill('sara@example.com');
    await page.getByLabel('What needs building or fixing?').fill('A pipeline & a pipe.');
    await page.getByRole('button', { name: 'Send message' }).click();
  };
  await fill();
  await expect(page.locator('.sent')).toContainText('Message sent');
  expect(sent).toMatchObject({ name: 'Sara', email: 'sara@example.com', topic: 'A job', message: 'A pipeline & a pipe.' });
  works = false;
  await fill();
  const mail = page.getByRole('link', { name: 'Send it as an email instead' });
  await expect(mail).toHaveAttribute('href', /^mailto:.*A%20pipeline%20%26%20a%20pipe\./);
  await expect(page.getByLabel('Your name')).toHaveValue('Sara');
});

test('the lost pipe on the case study page was never stored', async ({ page }) => {
  await page.goto('/data-loss.html');
  const draw = page.getByRole('button', { name: 'Draw a pipe' });
  await draw.click();
  await draw.click();
  await expect(page.locator('.seen .on')).toHaveCount(5);
  await expect(page.locator('.stored .on')).toHaveCount(4);
  await page.getByRole('button', { name: 'Reload the page' }).click();
  await expect(page.locator('.seen .on')).toHaveCount(4);
  await expect(page.locator('.said')).toContainText('Pipe 5 vanished');
  await page.getByRole('button', { name: 'Show the server log' }).click();
  await expect(page.locator('.log')).toContainText('batch rejected, pipe 5 not stored');
});

test('the menu works on a phone', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the desktop header shows its links');
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.click();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Experience' }).click();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#experience h2')).toBeInViewport();
});

test('without scripts everything is still there', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL! });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.fit')).toBeVisible();
  await expect(page.locator('.part')).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Where I’ve worked' })).toBeVisible();
  await expect(page.locator('.certs a').first()).toHaveAttribute('href', /\.webp$/);
  await context.close();
});
