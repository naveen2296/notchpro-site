"use client";

import { useEffect, useId } from "react";

// Apple-style Liquid Glass edges. In Chromium, backdrop-filter can run an SVG filter, so the backdrop is
// pushed along a displacement map that bends what's behind the glass near its rim (a rounded-rectangle
// distance field), on top of the usual blur. Other browsers keep the plain frosted blur from .glass.

let chromium: boolean | null = null;
function isChromium() {
  if (chromium === null) {
    const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands ?? [];
    chromium = brands.some((b) => /Chromium|Google Chrome|Microsoft Edge/.test(b.brand));
  }
  return chromium;
}

function displacementMap(w: number, h: number, r: number, band: number) {
  const W = Math.max(8, Math.round(w / 2));
  const H = Math.max(8, Math.round(h / 2));
  const s = W / w;
  const R = r * s;
  const B = Math.max(4, band * s);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      // Signed distance to a rounded rectangle, and the direction to its nearest edge.
      const px = x + 0.5 - W / 2;
      const py = y + 0.5 - H / 2;
      const qx = Math.abs(px) - (W / 2 - R);
      const qy = Math.abs(py) - (H / 2 - R);
      let nx: number, ny: number, dist: number;
      if (qx > 0 && qy > 0) {
        const len = Math.hypot(qx, qy) || 1;
        dist = R - len;
        nx = (qx / len) * Math.sign(px);
        ny = (qy / len) * Math.sign(py);
      } else if (qx > qy) {
        dist = R - qx;
        nx = Math.sign(px);
        ny = 0;
      } else {
        dist = R - qy;
        nx = 0;
        ny = Math.sign(py);
      }
      const t = Math.max(0, Math.min(1, 1 - dist / B));
      const m = t * t * (3 - 2 * t);
      const i = (y * W + x) * 4;
      // Pull the backdrop inwards near the edge, like light bending through a thick lens rim.
      img.data[i] = 128 - nx * m * 127;
      img.data[i + 1] = 128 - ny * m * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

/**
 * Adds Liquid Glass refraction to the element in `target`. Keep the element's own .glass classes for the
 * frosting; this only adds the bent edge in Chromium.
 */
export function useLiquidGlass(target: React.RefObject<HTMLElement | null>, { radius = 7, band = 22, scale = 46, blur = 22 } = {}) {
  const id = "lg" + useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    const el = target.current;
    if (!el || !isChromium() || window.matchMedia("(prefers-reduced-transparency: reduce)").matches) return;
    const ns = "http://www.w3.org/2000/svg";
    const s = document.createElementNS(ns, "svg");
    s.setAttribute("width", "0");
    s.setAttribute("height", "0");
    s.setAttribute("aria-hidden", "true");
    s.style.position = "absolute";
    s.innerHTML = `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage result="map" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none"/><feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    document.body.appendChild(s);
    const img = s.querySelector("feImage")!;

    const st = { last: "", timer: 0 };
    const update = () => {
      const r = el.getBoundingClientRect();
      const key = `${Math.round(r.width / 8)}x${Math.round(r.height / 8)}`;
      if (key === st.last || r.width < 4 || r.height < 4) return;
      st.last = key;
      img.setAttribute("href", displacementMap(r.width, r.height, Math.min(radius, r.height / 2), band));
    };
    const ro = new ResizeObserver(() => {
      window.clearTimeout(st.timer);
      st.timer = window.setTimeout(update, 60);
    });
    ro.observe(el);
    update();
    // A stylesheet rule with !important, so inline styles (React, Motion) can't overwrite the filter.
    const css = document.createElement("style");
    css.textContent = `[data-lg="${id}"]{backdrop-filter:url(#${id}) blur(${blur}px) saturate(190%) brightness(1.06) !important}`;
    document.head.appendChild(css);
    el.setAttribute("data-lg", id);
    return () => {
      ro.disconnect();
      window.clearTimeout(st.timer);
      el.removeAttribute("data-lg");
      css.remove();
      s.remove();
    };
  }, [target, id, radius, band, scale, blur]);
}
