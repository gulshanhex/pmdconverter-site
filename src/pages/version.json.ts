import type { APIRoute } from 'astro';
import { execFileSync } from 'node:child_process';
import pkg from '../../package.json';

export const GET: APIRoute = () => {
  let revision = 'source-snapshot';
  try { revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(); } catch {}
  return Response.json({ version: pkg.version, revision, engine: pkg.dependencies['pmd-converter'] });
};
