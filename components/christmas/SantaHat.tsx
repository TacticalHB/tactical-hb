"use client";

import { useId } from "react";
import { useChristmas } from "./useChristmas";

/* A Father Christmas hat to perch on things until 31 December 2026 (Mario:
   on the T of TACTICAL HB, and on the hookah's own listing). Purely a
   decoration: hidden from screen readers, never in the way of a tap, and it
   takes itself off with the offer. Size and place it with className. */
export default function SantaHat({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (!useChristmas()) return null;
  return (
    <svg viewBox="0 0 280 236" aria-hidden="true" className={`absolute pointer-events-none select-none ${className}`} style={{ overflow: "visible", ...style }}>
      <defs>
        <linearGradient id={`${id}r`} x1=".1" y1=".2" x2=".9" y2=".9">
          <stop stopColor="#F0424A" /><stop offset=".45" stopColor="#D3172A" /><stop offset="1" stopColor="#8E0816" />
        </linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#FFFFFF" /><stop offset=".6" stopColor="#FBF7F4" /><stop offset="1" stopColor="#D9CFCB" />
        </linearGradient>
        <radialGradient id={`${id}p`} cx=".38" cy=".32" r=".75">
          <stop stopColor="#FFFFFF" /><stop offset=".6" stopColor="#F8F3F0" /><stop offset="1" stopColor="#CFC4C0" />
        </radialGradient>
      </defs>
      {/* the bag of the hat, slumping to the right */}
      <path d="M24 182C30 104 72 22 146 12C206 4 246 46 252 112C236 92 214 84 192 92C206 122 212 154 208 186C150 204 78 204 24 182Z" fill={`url(#${id}r)`} />
      {/* folds */}
      <path d="M192 92C172 78 152 74 134 80" fill="none" stroke="#7E0612" strokeWidth="5" strokeLinecap="round" opacity=".55" />
      <path d="M66 172C70 124 92 76 128 48M150 176C156 148 154 122 146 100" fill="none" stroke="#7E0612" strokeWidth="4" strokeLinecap="round" opacity=".3" />
      <path d="M52 140C62 92 92 48 138 32" fill="none" stroke="#FF8A8E" strokeWidth="6" strokeLinecap="round" opacity=".45" />
      {/* fur band */}
      <path d="M14 190C4 178 14 160 30 162C38 150 56 150 64 160C74 150 92 152 98 162C108 152 126 152 134 162C144 152 162 150 170 160C180 150 198 150 206 160C222 156 234 172 226 188C230 204 216 218 200 212C190 222 172 222 164 214C154 224 136 224 128 215C118 225 100 224 92 215C82 224 64 222 56 213C42 220 18 212 14 190Z" fill={`url(#${id}f)`} stroke="#D8CBC6" strokeWidth="2" />
      <circle cx="252" cy="126" r="25" fill={`url(#${id}p)`} stroke="#D8CBC6" strokeWidth="2" />
    </svg>
  );
}
