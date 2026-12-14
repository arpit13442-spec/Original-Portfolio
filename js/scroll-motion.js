/**
 * Scroll motion for every section below the hero (framer-motion's engine, vanilla build):
 *  - Lenis smooth scrolling
 *  - ScrollReveal      : opacity 0 / y 40 / blur 4px -> visible, whileInView-style, once, amount 0.2
 *  - MaskedTextReveal  : words slide up from an overflow-hidden mask, 0.05s stagger
 *  - Staggered groups  : project / skill / cert / experience / highlight cards, 0.1s stagger
 *
 * If the CDN imports fail this module never runs, so the original CSS `.reveal`
 * fallback in app.js keeps the page fully visible. Reduced motion also skips everything.
 */
import { animate, inView } from "https://cdn.jsdelivr.net/npm/motion@12/+esm";
import Lenis from "https://cdn.jsdelivr.net/npm/lenis@1/+esm";

const EASE = [0.22, 1, 0.36, 1];
const VIEWPORT = { once: true, amount: 0.2 };
const STAGGER_CHILDREN = 0.1;
const WORD_STAGGER = 0.05;

const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
  document.documentElement.getAttribute("data-reduced-motion") === "true";

/* ------------------------------------------------------------------ */
/* Shared: hide / reveal primitive                                     */
/* ------------------------------------------------------------------ */
function hide(el) {
  el.classList.remove("reveal"); // retire the old CSS/IntersectionObserver reveal for this element
  el.style.opacity = "0";
  el.style.transform = "translate3d(0, 40px, 0)";
  el.style.filter = "blur(4px)";
}

function show(el, delay = 0) {
  const controls = animate(
    el,
    { opacity: [0, 1], y: [40, 0], filter: ["blur(4px)", "blur(0px)"] },
    { duration: 0.9, delay, ease: EASE }
  );
  // Hand transform/filter back to CSS + the card-tilt code once finished.
  controls.finished.then(() => {
    el.style.removeProperty("opacity");
    el.style.removeProperty("transform");
    el.style.removeProperty("filter");
  });
}

/* ------------------------------------------------------------------ */
/* <ScrollReveal>                                                      */
/* ------------------------------------------------------------------ */
export function ScrollReveal(el, { delay = 0, viewport = VIEWPORT } = {}) {
  if (el.dataset.scrollRevealBound) return;
  el.dataset.scrollRevealBound = "true";
  hide(el);
  const stop = inView(el, () => { show(el, delay); stop(); }, { amount: viewport.amount });
  return stop;
}

/* ------------------------------------------------------------------ */
/* <MaskedTextReveal>                                                  */
/* ------------------------------------------------------------------ */
export function MaskedTextReveal(el, { stagger = WORD_STAGGER, delay = 0, viewport = VIEWPORT } = {}) {
  if (el.dataset.maskedBound) return;
  const text = el.textContent.trim();
  if (!text) return;
  el.dataset.maskedBound = "true";
  el.setAttribute("aria-label", text);

  const words = text.split(/\s+/);
  el.textContent = "";
  const inner = [];
  words.forEach((w, i) => {
    const mask = document.createElement("span");
    mask.className = "mtr-mask";
    mask.setAttribute("aria-hidden", "true");
    const word = document.createElement("span");
    word.className = "mtr-word";
    word.textContent = w;
    word.style.transform = "translate3d(0, 110%, 0)"; // hidden until revealed (inline, so clearing it later is safe)
    mask.appendChild(word);
    el.appendChild(mask);
    if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    inner.push(word);
  });

  const stop = inView(
    el,
    () => {
      inner.forEach((word, i) => {
        const c = animate(word, { y: ["110%", "0%"] }, { duration: 0.8, delay: delay + i * stagger, ease: EASE });
        c.finished.then(() => word.style.removeProperty("transform"));
      });
      stop();
    },
    { amount: viewport.amount }
  );
}

/* ------------------------------------------------------------------ */
/* Staggered groups (cards arrive sequentially as they scroll in)      */
/* ------------------------------------------------------------------ */
function StaggerGroup(container) {
  let queue = [];
  let scheduled = false;
  const flush = () => {
    scheduled = false;
    const batch = queue;
    queue = [];
    // Items entering in the same scroll step arrive sequentially, 0.1s apart.
    batch.forEach((el, i) => show(el, i * STAGGER_CHILDREN));
  };
  const prep = (child) => {
    if (child.dataset.staggerBound) return;
    child.dataset.staggerBound = "true";
    hide(child);
    const stop = inView(
      child,
      () => {
        queue.push(child);
        if (!scheduled) { scheduled = true; requestAnimationFrame(flush); }
        stop();
      },
      { amount: VIEWPORT.amount }
    );
  };
  const scan = () => Array.from(container.children).forEach(prep);
  scan();
  // app.js re-renders these grids (filters, editor) – animate the new cards too.
  new MutationObserver(scan).observe(container, { childList: true });
}

/* ------------------------------------------------------------------ */
/* Lenis                                                               */
/* ------------------------------------------------------------------ */
function initLenis() {
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: { offset: -64 } });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  // Let native scrolling work inside modals / drawers.
  document
    .querySelectorAll(".modal-backdrop, .modal-body, .mobile-drawer")
    .forEach((n) => n.setAttribute("data-lenis-prevent", ""));
  window.__lenis = lenis;
}

/* ------------------------------------------------------------------ */
function boot() {
  if (reduced()) return;
  initLenis();

  const GROUPS = ["#skills-grid", "#projects-grid", "#certificates-grid", "#about-highlights", "#experience-list"];
  const groupEls = GROUPS.map((s) => document.querySelector(s)).filter(Boolean);
  groupEls.forEach(StaggerGroup);

  const scope = document.querySelectorAll("main > section:not(#top), footer#contact");
  scope.forEach((section) => {
    section.querySelectorAll(".section-title, .subsection-title, .form-title").forEach((h) => MaskedTextReveal(h, { delay: 0.1 }));
    section.querySelectorAll(".reveal").forEach((el) => {
      if (groupEls.some((g) => g.contains(el))) return; // owned by a stagger group
      ScrollReveal(el);
    });
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
