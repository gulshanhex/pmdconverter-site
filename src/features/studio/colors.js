export function normalizeHex(value) {
  const normalized = String(value).trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(normalized)) return "#" + normalized.split("").map(x => x+x).join("");
  return /^[0-9a-f]{6}$/.test(normalized) ? "#" + normalized : null;
}
