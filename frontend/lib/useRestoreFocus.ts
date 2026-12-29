import { useEffect } from "react";

/** Our overlays unmount on close, so Radix can't hand focus back: return it to whatever opened them. */
export function useRestoreFocus() {
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    return () => {
      // Wait a frame so the overlay's own focus handling has finished.
      requestAnimationFrame(() => opener?.isConnected && opener.focus());
    };
  }, []);
}
