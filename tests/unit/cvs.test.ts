import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

// Older links and scripts read the CVs from assets/, the site serves them from public/assets/. They must be the same files.
for (const name of ['Industry', 'Academic']) {
  test(`both copies of the ${name.toLowerCase()} CV are the same`, async () => {
    const file = `assets/Danyal_Shah_${name}_CV.pdf`;
    const here = await readFile(file);
    assert.ok(here.equals(await readFile(`public/${file}`)));
  });
}
