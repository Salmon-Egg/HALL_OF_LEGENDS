import { cp, mkdir } from 'node:fs/promises';

await mkdir('dist', { recursive: true });
for (const path of ['index.html', 'career-systems.js', 'account.js', 'account.css', 'sw.js',
  'manifest.webmanifest', '_headers', '_routes.json', 'assets', 'icons']) {
  await cp(path, `dist/${path}`, { recursive: true });
}
