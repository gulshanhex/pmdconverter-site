/** A real textarea on top of the canvas, with the same document coordinates. */
export function createTextEditor({
  element,
  getLayer,
  getZoom,
  getSnapshot,
  canEdit,
  onInput,
  onCommit,
  onPaint,
}) {
  let activeId = null,
    before = null;
  function sync() {
    const l = activeId && getLayer(activeId);
    if (!l) return;
    const zoom = getZoom();
    Object.assign(element.style, {
      left: `${l.x * zoom}px`,
      top: `${l.y * zoom}px`,
      width: `${l.width * zoom}px`,
      height: `${l.height * zoom}px`,
      fontFamily: `"${l.fontFamily}"`,
      fontSize: `${l.fontSize * zoom}px`,
      fontWeight: l.bold ? "700" : "400",
      fontStyle: l.italic ? "italic" : "normal",
      lineHeight: String(l.lineHeight),
      color: l.fill,
      textAlign: l.align,
      opacity: String(l.opacity),
      transform: `rotate(${l.rotation}deg)`,
    });
  }
  function finish() {
    if (!activeId) return;
    const l = getLayer(activeId),
      changed =
        l &&
        before &&
        l.text !==
          before.pages.flatMap((p) => p.layers).find((n) => n.id === activeId)
            ?.text;
    activeId = null;
    element.hidden = true;
    if (changed) onCommit(before);
    before = null;
    onPaint();
  }
  element.addEventListener("input", () => {
    const l = activeId && getLayer(activeId);
    if (!l) return;
    l.text = element.value;
    onInput(l);
  });
  element.addEventListener("blur", finish);
  element.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" ||
      ((event.ctrlKey || event.metaKey) && event.key === "Enter")
    ) {
      event.preventDefault();
      element.blur();
    }
  });
  return {
    get activeId() {
      return activeId;
    },
    sync,
    finish,
    begin(id, { selectAll = false } = {}) {
      if (!canEdit()) return;
      finish();
      const l = getLayer(id);
      if (l?.type !== "text") return;
      activeId = id;
      before = getSnapshot();
      element.value = l.text;
      element.hidden = false;
      sync();
      onPaint();
      element.focus({ preventScroll: false });
      if (selectAll) element.select();
      else
        element.setSelectionRange(element.value.length, element.value.length);
    },
  };
}
