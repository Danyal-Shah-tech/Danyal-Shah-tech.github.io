import astro from 'eslint-plugin-astro';
import ts from 'typescript-eslint';

export default ts.config(
  { ignores: ['dist', '.astro', 'art/index.html'] },
  ...ts.configs.recommended,
  ...astro.configs.recommended,
  ...(astro.configs['jsx-a11y-recommended'] ?? []),
  { rules: { '@typescript-eslint/no-non-null-assertion': 'off' } },
);
