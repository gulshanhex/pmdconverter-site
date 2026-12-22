/** A scheduled article is public only after its publication date, never merely because it is not a draft. */
export function isPublicationDue({ draft, pubDate, published }, cutoff = Date.now()) {
  const date = pubDate ?? published;
  if (draft || date == null) return false;
  const timestamp = new Date(date).valueOf();
  return Number.isFinite(timestamp) && timestamp <= cutoff;
}
