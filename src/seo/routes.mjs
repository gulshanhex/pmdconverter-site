export const routeAliases = [
  ['/studio/', '/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/'],
  ['/pmd-design-studio/', '/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/'],
  ['/image-to-pmd/', '/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/'],
  ['/image-to-pmd-converter/', '/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/'],
  ['/word-to-pmd-converter/', '/word-doc-and-docx-to-pagemaker-7-pmd-converter/'],
  ['/pdf-to-pagemaker-7-converter/', '/pdf-to-pagemaker-7-pmd-converter/'],
  ['/pdf-to-pmd/', '/pdf-to-pagemaker-7-pmd-converter/'],
  ['/pdf-to-pmd-converter/', '/pdf-to-pagemaker-7-pmd-converter/'],
  ['/templates/', '/pagemaker-7-blank-templates/'],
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
