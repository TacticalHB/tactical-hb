"use client";

import { useSyncExternalStore } from "react";
import { christmasActive, christmasDaysLeft } from "@/lib/christmas";

/* Is the Christmas offer on, right now, in this browser? Re-checked every 20
   seconds, so a page left open across midnight on 31 December flips by itself.
   Delete with lib/christmas in January. */
function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 20_000);
  return () => clearInterval(id);
}

export function useChristmas(): boolean {
  return useSyncExternalStore(subscribe, () => christmasActive(), () => christmasActive());
}

export function useChristmasDaysLeft(): number {
  return useSyncExternalStore(subscribe, () => christmasDaysLeft(), () => christmasDaysLeft());
}
