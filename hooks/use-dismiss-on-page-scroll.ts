import { useEffect } from "react";

export function useDismissOnPageScroll(open: boolean, setOpen: (open: boolean) => void) {
  useEffect(() => {
    if (!open) return;
    // Inner panel scroll events don't bubble to the window.
    const dismiss = () => setOpen(false);
    window.addEventListener("scroll", dismiss, { passive: true, once: true });
    return () => window.removeEventListener("scroll", dismiss);
  }, [open, setOpen]);
}
