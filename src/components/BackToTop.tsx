import { useEffect, useState } from "react";
import "./BackToTop.css";

/** Focus destination for the back-to-top control. */
export type BackToTopProps = {
  /** ID of a focusable page element, typically the main content container. */
  targetId: string;
};

/**
 * Shows a return-to-top button after 300 pixels of scrolling.
 * Restores focus to the target and respects reduced-motion preferences.
 */
export default function BackToTop({ targetId }: BackToTopProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function updateVisibility() {
      setVisible(window.scrollY > 300);
    }

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  function scrollToTop() {
    document.getElementById(targetId)?.focus({ preventScroll: true });
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  if (!visible) return null;

  return (
    <button className="back-to-top" type="button" onClick={scrollToTop}>
      <span aria-hidden="true">↑</span> Back to top
    </button>
  );
}
