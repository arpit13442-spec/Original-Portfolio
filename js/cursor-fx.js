/**
 * Cursor-reactive effects for everything below the hero:
 *  1. Page-wide spotlight + dot-matrix reveal (fixed layer behind all sections)
 *  2. Card glow that follows the cursor inside every glass-panel card
 *  3. Magnetic pull on every button outside the hero
 * Transform/opacity only. Disabled on touch / coarse pointers and for reduced motion.
 */
import { animate, motionValue } from "https://cdn.jsdelivr.net/npm/motion@12/+esm";
import { MagneticButton } from "./hero-interactions.js";

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const canTrack = () =>
  finePointer.matches &&
  !reduceQuery.matches &&
  document.documentElement.getAttribute("data-reduced-motion") !== "true";

const SOFT = { type: "spring", stiffness: 180, damping: 26, mass: 0.5 };

/* Build the glow + counter-translated dot-matrix pair used by both spotlights. */
function buildSpot(size, dotGap, glowAlpha, dotAlpha) {
  const root = document.createElement("div");
  root.className = "fx-spot";
  root.setAttribute("aria-hidden", "true");
  root.innerHTML =
    `<div class="fx-spot-glow" style="width:${size}px;height:${size}px;background:radial-gradient(circle,rgba(10,217,248,${glowAlpha}) 0%,rgba(10,217,248,${glowAlpha / 2.5}) 40%,transparent 70%)"></div>` +
    `<div class="fx-spot-reveal" style="width:${size}px;height:${size}px"><div class="fx-spot-dots" style="background-image:radial-gradient(circle,rgba(159,237,255,${dotAlpha}) 1px,transparent 1.5px);background-size:${dotGap}px ${dotGap}px"></div></div>`;
  return root;
}

function driveSpot(root, size, getBounds) {
  const glow = root.querySelector(".fx-spot-glow");
  const reveal = root.querySelector(".fx-spot-reveal");
  const dots = root.querySelector(".fx-spot-dots");
  const x = motionValue(0), y = motionValue(0), o = motionValue(0);
  const paint = () => {
    const tx = x.get() - size / 2, ty = y.get() - size / 2;
    glow.style.transform = reveal.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0)`;
    dots.style.transform = `translate3d(${(-tx).toFixed(1)}px,${(-ty).toFixed(1)}px,0)`;
  };
  x.on("change", paint);
  y.on("change", paint);
  o.on("change", (v) => (root.style.opacity = v.toFixed(3)));
  let fresh = true;
  const sizeDots = () => {
    const b = getBounds();
    dots.style.width = b.width + "px";
    dots.style.height = b.height + "px";
  };
  return {
    move(px, py) {
      if (fresh) { x.set(px); y.set(py); fresh = false; sizeDots(); }
      animate(x, px, SOFT);
      animate(y, py, SOFT);
    },
    show() { animate(o, 1, { duration: 0.3, ease: "easeOut" }); },
    hide() { animate(o, 0, { duration: 0.45, ease: "easeOut" }); fresh = true; },
    sizeDots,
  };
}

/* 1. Page-wide spotlight ------------------------------------------------ */
function initPageSpotlight() {
  const host = document.getElementById("global-bg-3d-layer");
  if (!host) return;
  const SIZE = 200;
  const root = buildSpot(SIZE, 22, 0.08, 0.5);
  host.appendChild(root);
  const spot = driveSpot(root, SIZE, () => ({ width: innerWidth, height: innerHeight }));
  addEventListener("resize", spot.sizeDots);
  const hero = document.getElementById("top");

  document.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || !canTrack()) return;
    // Hero has its own spotlight; stay out of its way.
    const inHero = hero && e.target instanceof Node && hero.contains(e.target);
    if (inHero) { spot.hide(); return; }
    spot.show();
    spot.move(e.clientX, e.clientY);
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", spot.hide);
}

/* 2. Card glow ---------------------------------------------------------- */
function initCardGlow() {
  const SIZE = 160;
  const states = new WeakMap();
  const SELECTOR = ".glass-panel:not(.modal-panel)";

  const ensure = (card) => {
    let s = states.get(card);
    if (s) return s;
    const root = buildSpot(SIZE, 18, 0.1, 0.45);
    root.classList.add("fx-card-spot");
    card.insertBefore(root, card.firstChild);
    s = driveSpot(root, SIZE, () => ({ width: card.clientWidth, height: card.clientHeight }));
    states.set(card, s);
    return s;
  };

  document.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || !canTrack() || !(e.target instanceof Element)) return;
    const card = e.target.closest(SELECTOR);
    if (!card) return;
    const s = ensure(card);
    const r = card.getBoundingClientRect(); // tilt is tiny; good enough
    s.show();
    s.move(e.clientX - r.left, e.clientY - r.top);
  }, { passive: true });

  document.addEventListener("pointerout", (e) => {
    if (!(e.target instanceof Element)) return;
    const card = e.target.closest(SELECTOR);
    if (!card || (e.relatedTarget instanceof Node && card.contains(e.relatedTarget))) return;
    states.get(card)?.hide();
  });
}

/* 3. Magnetic buttons everywhere ---------------------------------------- */
function initMagnetic() {
  document
    .querySelectorAll(".btn:not(.btn-full)")
    .forEach((b) => {
      if (b.closest(".hero-cta-row, .modal-backdrop, .mobile-drawer, form")) return; // hero done; keep form/modals stable
      if (b.parentElement?.classList.contains("magnetic-wrap")) return;
      new MagneticButton(b, { strength: 0.25, max: 8 });
    });
}

function boot() {
  if (!finePointer.matches) return;
  initPageSpotlight();
  initCardGlow();
  initMagnetic();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
