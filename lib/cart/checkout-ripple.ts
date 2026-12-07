import { sweepPage } from "@/components/liquid-glass/glass-sweep";

type RippleOrigin = { x: number; y: number };

export function checkoutOrigin(element = document.activeElement): RippleOrigin {
  if (element && element !== document.body) {
    const { left, top, width, height } = element.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    if (width && height && x >= 0 && x <= innerWidth && y >= 0 && y <= innerHeight) {
      return { x, y };
    }
  }
  return { x: innerWidth / 2, y: innerHeight / 2 };
}

// Keep checkout usable when animation support is missing or the tab is in the background.
export async function playCheckoutRipple(origin: RippleOrigin | null) {
  if (
    document.hidden ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    typeof CSS === "undefined" ||
    !("registerProperty" in CSS) ||
    !Element.prototype.animate
  )
    return;

  const { x, y } = origin ?? checkoutOrigin();
  // sweepPage changes the view under the wave. Allow the refracted front to cross the
  // current view before the browser replaces the document with Shopify Checkout.
  let finishWave: (() => void) | undefined;
  const waveVisible = new Promise<void>((resolve) => {
    finishWave = resolve;
  });
  let deadline: ReturnType<typeof setTimeout> | undefined;
  try {
    if (
      sweepPage({
        from: "center",
        at: { x, y },
        work: Promise.resolve(),
        under: null,
        colors: ["#272c30", "#68757b", "#c8d1d4", "#ffffff"],
        tune: { gather: 100, snap: 100, wave: { travel: 0.55, particleCount: 0 } },
        change: () => {
          setTimeout(() => finishWave?.(), 560);
        },
      })
    ) {
      await Promise.race([
        waveVisible,
        new Promise<void>((resolve) => {
          deadline = setTimeout(resolve, 1000);
        }),
      ]);
      return;
    }
  } catch {
    // Keep the CSS wave available when the renderer cannot start.
  } finally {
    clearTimeout(deadline);
  }
  const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
  const ripple = document.createElement("div");
  ripple.className = "checkout-ripple";
  ripple.setAttribute("aria-hidden", "true");
  ripple.style.setProperty("--wave-origin", `${x}px ${y}px`);
  document.body.append(ripple);
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const animation = ripple.animate(
      [
        { "--checkout-radius": "0px", opacity: 0 },
        { "--checkout-radius": `${radius * 0.16}px`, opacity: 1, offset: 0.16 },
        { "--checkout-radius": `${radius + 70}px`, opacity: 0.8 },
      ],
      { duration: 560, easing: "cubic-bezier(.22,.55,.35,1)", fill: "forwards" },
    );
    await Promise.race([
      animation.finished,
      new Promise<void>((resolve) => {
        timer = setTimeout(resolve, 700);
      }),
    ]);
  } catch {
    // A cancelled or unsupported animation must still release the navigation.
  } finally {
    clearTimeout(timer);
    ripple.remove();
  }
}
