// Drag a choice onto the scene. A tap alone does not finish the choice.
(function () {
  let active = null;

  function locked() {
    return window.ToddlerFlow && ToddlerFlow.locked();
  }

  function resolveAll(target) {
    if (!target) return [];
    if (typeof target === "function") {
      const one = target();
      return one ? [one] : [];
    }
    if (typeof target === "string") return [...document.querySelectorAll(target)];
    if (typeof target.length === "number" && !target.getBoundingClientRect) return [...target];
    return [target];
  }

  function over(el, x, y) {
    if (!el) return false;
    const box = el.getBoundingClientRect();
    const pad = 28;
    return x >= box.left - pad && x <= box.right + pad && y >= box.top - pad && y <= box.bottom + pad;
  }

  function overAny(target, x, y) {
    return resolveAll(target).some((el) => over(el, x, y));
  }

  function place(ghost, x, y) {
    ghost.style.left = x - ghost.offsetWidth / 2 + "px";
    ghost.style.top = y - ghost.offsetHeight / 2 + "px";
  }

  function markTargets(on) {
    document.body.classList.toggle("drag-active", on);
  }

  function clearMarks() {
    if (!active) return;
    resolveAll(active.target).forEach((zone) => zone.classList.remove("drag-over"));
  }

  function clear() {
    if (!active) return;
    clearMarks();
    if (active.ghost) active.ghost.remove();
    active.piece.classList.remove("dragging");
    markTargets(false);
    active = null;
  }

  function flyHome(ghost, piece, done) {
    const box = piece.getBoundingClientRect();
    ghost.style.transition = "left 0.22s ease, top 0.22s ease, transform 0.22s ease";
    ghost.style.left = box.left + (box.width - ghost.offsetWidth) / 2 + "px";
    ghost.style.top = box.top + (box.height - ghost.offsetHeight) / 2 + "px";
    ghost.style.transform = "scale(1) rotate(0deg)";
    setTimeout(() => {
      ghost.remove();
      if (done) done();
    }, 230);
  }

  function bind(piece, opts) {
    if (!piece || piece.dataset.dragBound === "1") return;
    piece.dataset.dragBound = "1";
    piece.classList.add("drag-piece");
    resolveAll(opts.target).forEach((zone) => zone.classList.add("drag-target"));

    piece.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (locked()) return;
      if (piece.classList.contains("used") || piece.classList.contains("hatched") || piece.classList.contains("counted") || piece.classList.contains("helped") || piece.classList.contains("home")) return;
      event.preventDefault();
      event.stopPropagation();
      const ghost = piece.cloneNode(true);
      ghost.classList.add("drag-ghost");
      ghost.removeAttribute("id");
      ghost.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
      document.body.appendChild(ghost);
      const box = piece.getBoundingClientRect();
      ghost.style.width = Math.max(72, box.width) + "px";
      ghost.style.height = Math.max(72, box.height) + "px";
      piece.classList.add("dragging");
      markTargets(true);
      active = {
        piece,
        ghost,
        opts,
        target: opts.target,
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        moved: false,
      };
      place(ghost, event.clientX, event.clientY);
      try {
        piece.setPointerCapture(event.pointerId);
      } catch (err) {}
    });
  }

  document.addEventListener("pointermove", (event) => {
    if (!active || event.pointerId !== active.id) return;
    event.preventDefault();
    if (Math.hypot(event.clientX - active.startX, event.clientY - active.startY) > 12) active.moved = true;
    place(active.ghost, event.clientX, event.clientY);
    resolveAll(active.target).forEach((zone) => {
      zone.classList.toggle("drag-over", over(zone, event.clientX, event.clientY));
    });
  });

  function finish(event) {
    if (!active || (event && event.pointerId !== active.id)) return;
    const current = active;
    const x = event ? event.clientX : current.startX;
    const y = event ? event.clientY : current.startY;
    const hit = current.moved && overAny(current.target, x, y);
    clearMarks();
    current.piece.classList.remove("dragging");
    markTargets(false);
    active = null;
    if (!hit) {
      flyHome(current.ghost, current.piece, () => {
        if (current.opts.miss) current.opts.miss(event);
      });
      return;
    }
    current.ghost.remove();
    resolveAll(current.target).forEach((zone) => {
      zone.classList.remove("drag-land");
      void zone.offsetWidth;
      zone.classList.add("drag-land");
      setTimeout(() => zone.classList.remove("drag-land"), 420);
    });
    if (current.opts.drop) {
      current.opts.drop(event || { clientX: x, clientY: y, currentTarget: current.piece });
    }
  }

  document.addEventListener("pointerup", finish);
  document.addEventListener("pointercancel", finish);

  window.ToddlerDrag = { bind };
})();
