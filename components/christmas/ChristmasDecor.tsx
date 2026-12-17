"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useChristmas } from "./useChristmas";
import { christmasCopy } from "./copy";

/* ---------------------------------------------------------------------------
   Falling snow and a string of lights under the header, shop-wide, until
   31 December 2026 (Mario: "make the website more christmasy, like add
   falling snow"). Delete with lib/christmas in January.

   IT NEVER GETS IN THE WAY. No pointer events, behind every menu and panel,
   and not on the checkout, where somebody is typing a card's worth of address.

   SNOW THAT SHOWS ON WHITE. The catalogue is #fff, where white snow is
   invisible — each flake is white with a soft blue-grey rim, so it reads on
   the white pages, the cream ones and the red banner alike.

   CHEAP ON A PHONE: about 25 flakes there and 60 on a desktop, 30 frames a
   second, stopped entirely in a hidden tab. No snow for anyone who asks their
   device for less motion, and a button turns it off for everyone else.
--------------------------------------------------------------------------- */

const KEY = "thb-snow";
const listeners = new Set<() => void>();
const readOff = () => {
  try { return localStorage.getItem(KEY) === "off"; } catch { return false; }
};
function useSnowOff(): boolean {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, readOff, () => false);
}
function setSnowOff(off: boolean) {
  try { localStorage.setItem(KEY, off ? "off" : "on"); } catch { /* private mode: lasts until reload */ }
  listeners.forEach((l) => l());
}

function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, c = cv?.getContext("2d");
    if (!cv || !c || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let w = 0, h = 0, raf = 0, last = 0;
    type Flake = { x: number; y: number; r: number; v: number; p: number; a: number; s: number };
    let flakes: Flake[] = [];
    const make = (y?: number): Flake => {
      const r = 1.6 + Math.random() ** 2 * 4.2;
      return { x: Math.random() * w, y: y ?? Math.random() * h, r, v: 16 + r * 9 + Math.random() * 14, p: Math.random() * 6.28, a: 8 + Math.random() * 20, s: Math.random() < 0.22 && r > 2.6 ? 1 : 0 };
    };
    const size = () => {
      const k = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      cv.width = w * k; cv.height = h * k;
      c.setTransform(k, 0, 0, k, 0, 0);
      const n = w < 768 ? 26 : 62;
      flakes = Array.from({ length: n }, () => make());
    };
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (t - last < 32) return;
      const dt = Math.min(0.08, (t - last) / 1000); last = t;
      c.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.v * dt;
        if (f.y > h + 12) Object.assign(f, make(-12));
        const x = f.x + Math.sin(t / 1400 + f.p) * f.a;
        c.globalAlpha = 0.9;
        if (f.s) {
          // a drawn six-armed flake, turning slowly
          c.save(); c.translate(x, f.y); c.rotate(t / 4000 + f.p);
          c.lineCap = "round";
          for (const [col, lw] of [["#9DB8D2", 2.2], ["#ffffff", 1.1]] as const) {
            c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
            for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3, q = f.r * 1.7; c.moveTo(-Math.cos(a) * q, -Math.sin(a) * q); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
            c.stroke();
          }
          c.restore();
        } else {
          c.beginPath(); c.arc(x, f.y, f.r, 0, 6.29);
          c.fillStyle = "#ffffff"; c.fill();
          c.lineWidth = 1; c.strokeStyle = "rgba(140,168,196,.75)"; c.stroke();
        }
      }
    };
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(draw); } };
    size(); vis();
    /* Width only: a phone's address bar hiding changes the height on every
       scroll, and rebuilding the snow each time would make it jump. */
    let pw = w;
    const onSize = () => { if (window.innerWidth !== pw) { pw = window.innerWidth; size(); } };
    window.addEventListener("resize", onSize);
    document.addEventListener("visibilitychange", vis);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onSize); document.removeEventListener("visibilitychange", vis); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 w-full h-full pointer-events-none" style={{ zIndex: 40 }} />;
}

const BULBS = ["#FFC94D", "#E3202B", "#2E9E5B", "#FA8246"];

function Lights() {
  /* One repeating garland, drawn once and tiled: 200px, five bulbs' worth of
     sag, so it fits any width without stretching the bulbs. */
  return (
    <div aria-hidden="true" dir="ltr" className="fixed left-0 right-0 pointer-events-none overflow-hidden" style={{ top: 63, height: 26, zIndex: 45 }}>
      <style>{`@keyframes thb-tw{0%,100%{opacity:1}50%{opacity:.42}}.thb-b{animation:thb-tw 2.6s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.thb-b{animation:none}}`}</style>
      <svg width="100%" height="26">
        <defs>
          <pattern id="thb-wire" width="200" height="26" patternUnits="userSpaceOnUse">
            <path d="M0 1Q50 17 100 1Q150 17 200 1" fill="none" stroke="#17402B" strokeWidth="1.6" />
          </pattern>
          {BULBS.map((col, i) => (
            <pattern key={col} id={`thb-bulb${i}`} width="200" height="26" patternUnits="userSpaceOnUse">
              {(() => {
                const x = 25 + i * 50, y = 9;
                return (
                  <>
                    <circle cx={x} cy={y + 8} r="8.5" fill={col} opacity=".22" />
                    <rect x={x - 2} y={y - 1.5} width="4" height="4" rx="1" fill="#17402B" />
                    <ellipse cx={x} cy={y + 7.5} rx="4" ry="5.4" fill={col} />
                    <ellipse cx={x - 1.3} cy={y + 5.6} rx="1" ry="1.7" fill="#fff" opacity=".85" />
                  </>
                );
              })()}
            </pattern>
          ))}
        </defs>
        <rect width="100%" height="26" fill="url(#thb-wire)" />
        {BULBS.map((col, i) => (
          <rect key={col} className="thb-b" style={{ animationDelay: `${i * -0.65}s` }} width="100%" height="26" fill={`url(#thb-bulb${i})`} />
        ))}
      </svg>
    </div>
  );
}

export default function ChristmasDecor({ locale }: { locale: string }) {
  const on = useChristmas();
  const off = useSnowOff();
  const path = usePathname() ?? "";
  if (!on || /\/(checkout|wholesale\/portal)(\/|$)/.test(path)) return null;
  const L = christmasCopy(locale);
  return (
    <>
      <Lights />
      {!off && <Snow />}
      <button
        type="button"
        onClick={() => setSnowOff(!off)}
        aria-pressed={!off}
        aria-label={off ? L.snowOn : L.snowOff}
        title={off ? L.snowOn : L.snowOff}
        className="fixed bottom-4 start-4 w-11 h-11 rounded-full grid place-items-center transition-opacity hover:opacity-100"
        style={{ zIndex: 41, background: "#ffffff", border: "1px solid #d9dfe6", color: off ? "#9aa4af" : "#C2101E", opacity: 0.85 }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M12 6 9.5 3.8M12 6l2.5-2.2M12 18l-2.5 2.2M12 18l2.5 2.2M6.8 9l-3.2.9M6.8 9 6 5.8M17.2 15l3.2-.9M17.2 15l.8 3.2M17.2 9l3.2.9M17.2 9l.8-3.2M6.8 15l-3.2-.9M6.8 15 6 18.2" />
          {off && <path d="M4 21 20 3" strokeWidth="2" />}
        </svg>
      </button>
    </>
  );
}
