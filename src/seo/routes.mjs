export const routeAliases = [
  ['/studio/', '/pmd-design-studio/'],
  ['/templates/', '/pagemaker-7-blank-templates/'],
  ['/image-to-pmd/', '/image-to-pmd-converter/'],
  ['/tutorials/cli/', '/tutorials/pmd-converter-terminal-cli/'],
  ['/tutorials/browser-module/', '/tutorials/javascript-pmd-converter-module/'],
];
export function canonicalPath(path) {
  for (const [old,next] of routeAliases) {
    if(path===old.slice(0,-1)) return next;
    if(path.startsWith(old)) return next+path.slice(old.length);
  }
  return path;
}
