export async function getPageInfo(doc, pageNumber) {
  const entry = doc.pages[pageNumber - 1];
  if (!entry.page) {
    entry.page = await (doc.loadPage ? doc.loadPage(pageNumber) : doc.pdfDoc.getPage(pageNumber));
    if (!entry.pointSize) {
      entry.pointSize = entry.page.getViewport({ scale: 1 });
    }
  }
  return entry;
}
