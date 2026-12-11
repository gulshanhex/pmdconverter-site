import { access, cp, writeFile } from 'node:fs/promises';
import { routeAliases } from './routes.mjs';

const exists = path => access(path).then(() => true, () => false);

export async function buildRouteAliases(dir) {
  const redirects = [];
  for (const [old, next] of routeAliases) {
    const source = new URL('.' + old, dir);
    const destination = new URL('.' + next, dir);
    if (!await exists(destination)) {
      if (!await exists(source)) throw new Error('Missing canonical page for redirect: ' + next);
      await cp(source, destination, { recursive: true });
    }
    redirects.push(
      old.slice(0, -1) + ' ' + next + ' 301',
      old + ' ' + next + ' 301',
      old + 'index.html ' + next + ' 301',
      old + '* ' + next + ':splat 301',
    );
  }
  await writeFile(new URL('_redirects', dir), redirects.join('\n') + '\n');
}
