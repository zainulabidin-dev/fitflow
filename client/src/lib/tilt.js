// Pointer-driven 3D tilt + spotlight for elements marked [data-tilt].
// Pure progressive enhancement: no-ops for reduced-motion and coarse
// pointers (touch), and never blocks clicks or keyboard use.
export function initTilt(root = document) {
  if (typeof window === "undefined") return () => {};
  const fine = window.matchMedia("(pointer: fine)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || reduced) return () => {};

  let raf = 0;
  let active = null;

  function onMove(event) {
    const el = event.target.closest?.("[data-tilt]");
    if (active && active !== el) reset(active);
    active = el || null;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      el.style.setProperty("--ry", `${((px - 0.5) * 10).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${((0.5 - py) * 10).toFixed(2)}deg`);
      el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      el.classList.add("is-tilting");
    });
  }
  function reset(el) {
    el.classList.remove("is-tilting");
    el.style.removeProperty("--rx");
    el.style.removeProperty("--ry");
  }
  function onLeave(event) {
    const el = event.target.closest?.("[data-tilt]");
    if (el && !el.contains(event.relatedTarget)) {
      reset(el);
      if (active === el) active = null;
    }
  }

  // Hero parallax: masthead layers drift opposite the pointer.
  function onHeroMove(event) {
    const hero = event.target.closest?.(".masthead");
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    hero.style.setProperty("--px", px.toFixed(3));
    hero.style.setProperty("--py", py.toFixed(3));
  }

  root.addEventListener("pointermove", onMove, { passive: true });
  root.addEventListener("pointermove", onHeroMove, { passive: true });
  root.addEventListener("pointerout", onLeave, { passive: true });
  return () => {
    cancelAnimationFrame(raf);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointermove", onHeroMove);
    root.removeEventListener("pointerout", onLeave);
  };
}
