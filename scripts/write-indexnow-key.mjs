import { stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { checkKey, keyEnv } from './indexnow-config.mjs';

try {
  const key = checkKey(process.env[keyEnv], false);
  if (!key) {
    console.log(`IndexNow: ${keyEnv} absent; no verification file generated.`);
  } else {
    // This public proof belongs in the freshly built, gitignored dist/ directory,
    // not source, public/, runtime JS, a client env var, or deployment logs.
    const dir = resolve('dist');
    if (!(await stat(dir)).isDirectory()) throw new Error('Build dist/ before generating IndexNow verification.');
    await writeFile(resolve(dir, key + '.txt'), key, { encoding:'utf8', flag:'wx' });
    console.log('IndexNow: root verification file generated in dist/.');
  }
} catch {
  // A path-containing fs error may contain the key: never echo the raw error.
  console.error(`IndexNow: proof generation failed. Check ${keyEnv} format and ensure dist/ is freshly built and writable.`);
  process.exitCode = 1;
}
