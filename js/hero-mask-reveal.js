/**
 * Dual-layer mask reveal for the hero copy.
 *  - baseLayer  : the existing `.hero-copy` (untouched)
 *  - revealLayer: an aria-hidden, inert clone stacked pixel-for-pixel on top, restyled
 *                 (accent background, inverted text, mono wireframe accents) and clipped by a
 *                 circular CSS mask that follows the cursor (Motion motionValue + spring).
 * Mask radius: 32px by default, springs to 240px over the main headline.
 * Never created on touch / coarse-pointer devices or with reduced motion.
 */
import { animate, motionValue } from "https://cdn.jsdelivr.net/npm/motion@12/+esm";

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const canTrack = () =>
  finePointer.matches &&
  !reduceQuery.matches &&
  document.documentElement.getAttribute("data-reduced-motion") !== "true";

const R_DEFAULT = 32;
const R_HEADLINE = 240;
const BLEED = 80; // layer extends this far past the copy box so a big circle isn't cut to a rectangle

function init() {
  const hero = document.querySelector("#top .hero-sticky");
  const base = document.querySelector("#top .hero-copy");
  if (!hero || !base || !canTrack()) return;

  /* ---- build the stacked reveal layer ------------------------------ */
  const layer = document.createElement("div");
  layer.className = "hero-reveal-layer";
  layer.setAttribute("aria-hidden", "true");
  layer.setAttribute("inert", "");
  const inner = document.createElement("div");
  inner.className = "hero-reveal-inner";
  layer.appendChild(inner);
  base.appendChild(layer);

  const rebuild = () => {
    const copy = Array.from(base.children)
      .filter((c) => c !== layer)
      .map((c) => c.cloneNode(true));
    inner.replaceChildren(...copy);
    inner.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
    inner.querySelectorAll("a, button").forEach((n) => n.setAttribute("tabindex", "-1"));
  };
  rebuild();

  // app.js fills headline / avatar text after load – keep the clone in sync.
  let queued = false;
  new MutationObserver((muts) => {
    if (muts.every((m) => layer.contains(m.target))) return;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; rebuild(); });
  }).observe(base, { childList: true, subtree: true, characterData: true });

  /* ---- motion values ------------------------------------------------ */
  const x = motionValue(-9999), y = motionValue(-9999), r = motionValue(0);
  const paint = () => {
    layer.style.setProperty("--mx", x.get().toFixed(1) + "px");
    layer.style.setProperty("--my", y.get().toFixed(1) + "px");
    layer.style.setProperty("--mr", Math.max(0, r.get()).toFixed(1) + "px");
  };
  [x, y, r].forEach((mv) => mv.on("change", paint));
  paint();

  const follow = { type: "spring", stiffness: 260, damping: 28, mass: 0.4 };
  const grow = { type: "spring", stiffness: 170, damping: 20, mass: 0.6 };
  let radiusTarget = -1;
  let fresh = true;
  const setRadius = (to) => {
    if (to === radiusTarget) return;
    radiusTarget = to;
    animate(r, to, grow);
  };

  hero.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || !canTrack()) return;
    const rect = layer.getBoundingClientRect();
    const px = e.clientX - rect.left, py = e.clientY - rect.top;
    if (fresh) { x.set(px); y.set(py); fresh = false; }
    animate(x, px, follow);
    animate(y, py, follow);
    const overHeadline = e.target instanceof Element && !!e.target.closest(".hero-copy .hero-title");
    setRadius(overHeadline ? R_HEADLINE : R_DEFAULT);
  });
  hero.addEventListener("pointerleave", () => { setRadius(0); fresh = true; });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
