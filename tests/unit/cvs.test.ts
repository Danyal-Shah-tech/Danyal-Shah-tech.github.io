import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

// Older links and scripts read the CVs from assets/, the site serves them from public/assets/. They must be the same files.
for (const name of ['Industry', 'Academic']) {
  test(`both copies of the ${name.toLowerCase()} CV are the same`, async () => {
    const [here, served] = await Promise.all(['assets', 'public/assets'].map((folder) => readFile(`${folder}/Danyal_Shah_${name}_CV.pdf`)));
    assert.ok(here.equals(served));
  });
}
