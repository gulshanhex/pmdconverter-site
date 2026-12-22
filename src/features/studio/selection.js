// Batch layout uses the visible, rotated bounding boxes rather than unrotated frames.
export function bounds(layer) {
  const angle = layer.rotation * Math.PI / 180;
  const w = Math.abs(Math.cos(angle)) * layer.width + Math.abs(Math.sin(angle)) * layer.height;
  const h = Math.abs(Math.sin(angle)) * layer.width + Math.abs(Math.cos(angle)) * layer.height;
  const x = layer.x + layer.width / 2, y = layer.y + layer.height / 2;
  return { left: x-w/2, right: x+w/2, top: y-h/2, bottom: y+h/2, center:x, middle:y };
}
export function layoutBatch(layers, action) {
  if (layers.length < 2 || layers.some(l => l.locked || l.hidden)) return false;
  const boxes = layers.map(l => ({ l, ...bounds(l) }));
  if (action === "horizontal" || action === "vertical") {
    if (layers.length < 3) return false;
    const horizontal = action === "horizontal", start = horizontal ? "left" : "top",
      end = horizontal ? "right" : "bottom", position = horizontal ? "x" : "y";
    boxes.sort((a,b) => a[start]-b[start]);
    // Keep both edge objects fixed and make the gaps (not centers) equal.
    const span = boxes.at(-1)[end]-boxes[0][start];
    const gap = (span-boxes.reduce((s,b)=>s+b[end]-b[start],0))/(boxes.length-1);
    if (gap <= 1e-8) return false;
    let cursor = boxes[0][end]+gap;
    for (const b of boxes.slice(1,-1)) {
      b.l[position] += cursor-b[start];
      cursor += b[end]-b[start]+gap;
    }
    return true;
  }
  if (!["left","center","right","top","middle","bottom"].includes(action)) return false;
  const horizontal = ["left","center","right"].includes(action);
  const min = Math.min(...boxes.map(b=>b[horizontal?"left":"top"]));
  const max = Math.max(...boxes.map(b=>b[horizontal?"right":"bottom"]));
  const target = ["left","top"].includes(action) ? min : ["right","bottom"].includes(action) ? max : (min+max)/2;
  for (const b of boxes) b.l[horizontal?"x":"y"] += target-b[action];
  return true;
}
