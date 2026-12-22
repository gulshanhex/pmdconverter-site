const cache = new Map();
export async function loadImages(assets) {
  const images = new Map();
  for (const [id, blob] of assets) {
    if (!blob.type.startsWith("image/")) continue;
    let entry = cache.get(blob);
    if (!entry) {
      entry = await createImageBitmap(blob);
      cache.set(blob, entry);
    }
    images.set(id, entry);
  }
  return images;
}
export function releaseImages() {
  for (const bitmap of cache.values()) bitmap.close();
  cache.clear();
}
export function wrapText(ctx, text, width) {
  const result = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      const proposed = line ? `${line} ${word}` : word;
      if (ctx.measureText(proposed).width <= width) {
        line = proposed;
        continue;
      }
      if (line) {
        result.push(line);
        line = "";
      }
      for (const char of word) {
        if (line && ctx.measureText(line + char).width > width) {
          result.push(line);
          line = "";
        }
        line += char;
      }
    }
    result.push(line);
  }
  return result;
}
// Shared by the editor, print preview, export and the crop-dialog preview.
export function paintPhoto(ctx, layer, image) {
  const c = layer.crop,
    sx = c.x * image.width,
    sy = c.y * image.height,
    sw = c.width * image.width,
    sh = c.height * image.height,
    ratio = Math.max(layer.width / sw, layer.height / sh),
    dw = sw * ratio,
    dh = sh * ratio;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, layer.width, layer.height);
  ctx.clip();
  ctx.drawImage(image, sx, sy, sw, sh, (layer.width - dw) / 2, (layer.height - dh) / 2, dw, dh);
  ctx.restore();
}
export function paintPage(ctx, doc, page, images, scale = 1) {
  ctx.save();
  ctx.scale(scale, scale);
  ctx.fillStyle = page.background || "#ffffff";
  ctx.fillRect(0, 0, doc.item.width, doc.item.height);
  for (const layer of page.layers) {
    if (layer.hidden) continue;
    ctx.save();
    ctx.globalAlpha = layer.opacity;
    ctx.translate(layer.x + layer.width / 2, layer.y + layer.height / 2);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    ctx.translate(-layer.width / 2, -layer.height / 2);
    ctx.beginPath();
    ctx.rect(0, 0, layer.width, layer.height);
    ctx.clip();
    if (layer.type === "text") {
      ctx.font = `${layer.italic ? "italic " : ""}${layer.bold ? "bold " : ""}${layer.fontSize}px "${layer.fontFamily}"`;
      ctx.fillStyle = layer.fill;
      ctx.textBaseline = "top";
      ctx.textAlign = layer.align;
      const x =
        layer.align === "center"
          ? layer.width / 2
          : layer.align === "right"
            ? layer.width
            : 0;
      wrapText(ctx, layer.text, layer.width).forEach((line, i) =>
        ctx.fillText(line, x, i * layer.fontSize * layer.lineHeight),
      );
    } else if (layer.type === "shape") {
      ctx.fillStyle = layer.fill;
      ctx.strokeStyle = layer.stroke;
      ctx.lineWidth = layer.strokeWidth;
      ctx.setLineDash(
        layer.strokeDash === "dashed"
          ? [6, 4]
          : layer.strokeDash === "dotted"
            ? [1, 3]
            : [],
      );
      ctx.lineCap = layer.strokeDash === "dotted" ? "round" : "butt";
      ctx.beginPath();
      if (layer.shape === "line") {
        ctx.moveTo(layer.strokeWidth / 2, layer.height / 2);
        ctx.lineTo(layer.width - layer.strokeWidth / 2, layer.height / 2);
      } else if (layer.shape === "ellipse")
        ctx.ellipse(
          layer.width / 2,
          layer.height / 2,
          Math.max(0.01, (layer.width - layer.strokeWidth) / 2),
          Math.max(0.01, (layer.height - layer.strokeWidth) / 2),
          0,
          0,
          Math.PI * 2,
        );
      else
        ctx.rect(
          layer.strokeWidth / 2,
          layer.strokeWidth / 2,
          layer.width - layer.strokeWidth,
          layer.height - layer.strokeWidth,
        );
      if (layer.shape !== "line" && layer.fillEnabled !== false) ctx.fill();
      if (layer.strokeWidth) ctx.stroke();
    } else {
      const image = images.get(layer.assetId);
      if (image) {
        paintPhoto(ctx, layer, image);
      }
    }
    ctx.restore();
  }
  ctx.restore();
}
export function hitTest(page, x, y, { includeLocked = false } = {}) {
  return [...page.layers].reverse().find((l) => {
    if (l.hidden || (l.locked && !includeLocked)) return false;
    const angle = (-l.rotation * Math.PI) / 180,
      dx = x - l.x - l.width / 2,
      dy = y - l.y - l.height / 2;
    return (
      Math.abs(dx * Math.cos(angle) - dy * Math.sin(angle)) <= l.width / 2 &&
      Math.abs(dx * Math.sin(angle) + dy * Math.cos(angle)) <= l.height / 2
    );
  });
}
