// One short, calm movement for section jumps. Every jump takes the same time.
// A distant section glides over the last stretch only, so the rest of the menu
// never flies past. A quick second tap skips the travel and just fades in.
const DURATION = 360;
const QUICK_TAP = 600;
let frame = 0;
let lastTap = -Infinity;
let fade: Animation | undefined;

export const isGliding = () => frame !== 0;

export function stopGlide() {
  if (!frame) return;
  cancelAnimationFrame(frame);
  frame = 0;
  for (const type of ["wheel", "touchstart", "keydown"])
    window.removeEventListener(type, interrupt);
}
// Stop here and let the tabs catch up with the actual position.
function yieldToGuest() {
  stopGlide();
  window.dispatchEvent(new Event("scroll"));
}
// The guest always wins over the animation. Section tabs start their own glide.
function interrupt(e: Event) {
  if (e.target instanceof Element && e.target.closest(".rail")) return;
  yieldToGuest();
}
function fadeIn(content: HTMLElement, from: number, duration: number) {
  fade = content.animate([{ opacity: from }, { opacity: 1 }], {
    duration,
    easing: "ease-out",
  });
}
export function glideTo(
  node: HTMLElement,
  content: HTMLElement,
  arrive: () => void,
) {
  const now = performance.now();
  const quick = now - lastTap < QUICK_TAP;
  lastTap = now;
  stopGlide();
  fade?.cancel();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return arrive();

  const from = window.scrollY;
  const margin = parseFloat(getComputedStyle(node).scrollMarginTop) || 0;
  const end = Math.max(
    0,
    Math.min(
      from + node.getBoundingClientRect().top - margin,
      document.documentElement.scrollHeight - innerHeight,
    ),
  );
  const distance = end - from;
  if (Math.abs(distance) < 2) return arrive();
  if (quick) {
    arrive();
    return fadeIn(content, 0.5, 180);
  }
  const reach = innerHeight * 0.4;
  const far = Math.abs(distance) > reach;
  const start = far ? end - Math.sign(distance) * reach : from;
  if (far) fadeIn(content, 0.15, DURATION);
  for (const type of ["wheel", "touchstart", "keydown"])
    window.addEventListener(type, interrupt, { passive: true });
  let last = from;
  function step(time: number) {
    // Something else scrolled, such as the scrollbar or the iPhone status bar.
    if (Math.abs(window.scrollY - last) > 2) return yieldToGuest();
    const t = Math.min(1, Math.max(0, (time - now) / DURATION));
    window.scrollTo(0, start + (end - start) * (1 - (1 - t) ** 3));
    last = window.scrollY;
    if (t < 1) {
      frame = requestAnimationFrame(step);
      return;
    }
    stopGlide();
    arrive();
  }
  frame = requestAnimationFrame(step);
}
