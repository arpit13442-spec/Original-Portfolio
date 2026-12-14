/**
 * Cursor-reactive hero: spotlight + dot-matrix reveal, depth parallax, magnetic buttons.
 * Uses Motion (the framer-motion engine, vanilla build): motionValue + spring animate(),
 * the equivalent of React's useMotionValue + useSpring. Only transform/opacity are animated.
 * Everything is disabled on touch / coarse-pointer devices and for reduced motion.
 */
import { animate, motionValue } from "https://cdn.jsdelivr.net/npm/motion@12/+esm";

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const isReduced = () =>
  reduceQuery.matches || document.documentElement.getAttribute("data-reduced-motion") === "true";
const canTrack = () => finePointer.matches && !isReduced();

const SPRING = { type: "spring", stiffness: 140, damping: 20, mass: 0.6 };
const spring = (mv, to, opts = SPRING) => animate(mv, to, opts);

/* ---------------------------------------------------------------- */
/* Reusable MagneticButton                                          */
/* ---------------------------------------------------------------- */
export class MagneticButton {
  /**
   * @param {HTMLElement} el button/anchor to make magnetic
   * @param {{strength?: number, max?: number}} opts strength = fraction of cursor offset, max = px cap
   */
  constructor(el, { strength = 0.3, max = 10 } = {}) {
    this.el = el;
    this.strength = strength;
    this.max = max;
    this.x = motionValue(0);
    this.y = motionValue(0);

    // Wrapper owns the transform so the button's own hover transitions are untouched.
    this.wrap = document.createElement("span");
    this.wrap.className = "magnetic-wrap";
    el.parentNode.insertBefore(this.wrap, el);
    this.wrap.appendChild(el);

    const apply = () => {
      this.wrap.style.transform = `translate3d(${this.x.get().toFixed(2)}px, ${this.y.get().toFixed(2)}px, 0)`;
    };
    this.x.on("change", apply);
    this.y.on("change", apply);

    this.center = null;
    el.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse" || !canTrack()) return;
      const r = this.wrap.getBoundingClientRect(); // measured at rest/entry to avoid feedback
      this.center = { x: r.left + r.width / 2 - this.x.get(), y: r.top + r.height / 2 - this.y.get() };
    });
    el.addEventListener("pointermove", (e) => {
      if (!this.center || e.pointerType !== "mouse" || !canTrack()) return;
      const clamp = (v) => Math.max(-this.max, Math.min(this.max, v));
      spring(this.x, clamp((e.clientX - this.center.x) * this.strength));
      spring(this.y, clamp((e.clientY - this.center.y) * this.strength));
    });
    const release = () => {
      this.center = null;
      spring(this.x, 0, { type: "spring", stiffness: 260, damping: 14, mass: 0.6 });
      spring(this.y, 0, { type: "spring", stiffness: 260, damping: 14, mass: 0.6 });
    };
    el.addEventListener("pointerleave", release);
    el.addEventListener("pointercancel", release);
  }
}

/* ---------------------------------------------------------------- */
/* Hero spotlight + parallax                                        */
/* ---------------------------------------------------------------- */
function initHeroFx() {
  const hero = document.querySelector("#top .hero-sticky");
  const spot = document.querySelector("[data-hero-spotlight]");
  const bg = document.querySelector("[data-hero-parallax-bg]");
  const fg = document.querySelector("#top .hero-grid");
  if (!hero || !spot || !bg || !fg) return;

  const reveal = spot.querySelector(".hero-spotlight-reveal");
  const dots = spot.querySelector(".hero-dotgrid");
  const glow = spot.querySelector(".hero-spotlight-glow");
  const SIZE = 560; // spotlight diameter; keep in sync with --spot-size in CSS
  const BG_MAX = 15;
  const FG_MAX = 8;

  // Raw pointer -> springs
  const sx = motionValue(0), sy = motionValue(0); // spotlight centre (px in hero)
  const px = motionValue(0), py = motionValue(0); // parallax, normalised -1..1
  const op = motionValue(0);

  const syncSize = () => {
    dots.style.width = hero.clientWidth + "px";
    dots.style.height = hero.clientHeight + "px";
  };
  new ResizeObserver(syncSize).observe(hero);
  syncSize();

  const renderSpot = () => {
    const x = sx.get() - SIZE / 2;
    const y = sy.get() - SIZE / 2;
    glow.style.transform = reveal.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    // counter-translate so the dot matrix stays fixed in hero space (only revealed under the cursor)
    dots.style.transform = `translate3d(${(-x).toFixed(1)}px, ${(-y).toFixed(1)}px, 0)`;
  };
  sx.on("change", renderSpot);
  sy.on("change", renderSpot);
  op.on("change", (v) => (spot.style.opacity = v.toFixed(3)));

  const renderParallax = () => {
    const x = px.get(), y = py.get();
    bg.style.transform = `translate3d(${(-x * BG_MAX).toFixed(2)}px, ${(-y * BG_MAX).toFixed(2)}px, 0)`;
    fg.style.transform = `translate3d(${(x * FG_MAX).toFixed(2)}px, ${(y * FG_MAX).toFixed(2)}px, 0)`;
  };
  px.on("change", renderParallax);
  py.on("change", renderParallax);

  let first = true;
  hero.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || !canTrack()) return;
    const r = hero.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (first) { sx.set(x); sy.set(y); first = false; }
    spring(sx, x, { type: "spring", stiffness: 180, damping: 26, mass: 0.5 });
    spring(sy, y, { type: "spring", stiffness: 180, damping: 26, mass: 0.5 });
    spring(px, (x / r.width - 0.5) * 2);
    spring(py, (y / r.height - 0.5) * 2);
  });
  hero.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse" || !canTrack()) return;
    animate(op, 1, { duration: 0.35, ease: "easeOut" });
  });
  hero.addEventListener("pointerleave", () => {
    animate(op, 0, { duration: 0.5, ease: "easeOut" });
    spring(px, 0);
    spring(py, 0);
    first = true;
  });
}

/* ---------------------------------------------------------------- */
function boot() {
  const root = document.documentElement;
  root.classList.toggle("hero-fx-on", finePointer.matches);
  finePointer.addEventListener?.("change", () => root.classList.toggle("hero-fx-on", finePointer.matches));
  if (!finePointer.matches) return; // touch / mobile: leave the hero exactly as-is

  initHeroFx();
  document.querySelectorAll(".hero-cta-row .btn").forEach((b) => new MagneticButton(b));
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
