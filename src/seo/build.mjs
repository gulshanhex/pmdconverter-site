import {cp,writeFile} from 'node:fs/promises';
import {routeAliases} from './routes.mjs';
export async function buildRouteAliases(dir) {
  const redirects=[];
  for(const [old,next]of routeAliases){
    await cp(new URL('.'+old,dir),new URL('.'+next,dir),{recursive:true});
    redirects.push(`${old.slice(0,-1)} ${next} 301`,`${old} ${next} 301`,`${old}* ${next}:splat 301`);
  }
  await writeFile(new URL('_redirects',dir),redirects.join('\n')+'\n');
}
