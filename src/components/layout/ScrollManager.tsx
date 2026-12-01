import { useEffect } from "react";
import { useLocation } from "react-router";

export default function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    let frame = 0;
    let secondFrame = 0;

    const scrollToLocation = () => {
      if (!hash) {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        return;
      }

      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) return;

      const navbar = document.querySelector<HTMLElement>("header");
      const sectionNavigation = document.querySelector<HTMLElement>(
        'nav[aria-label="Page sections"]',
      );
      const offset =
        (navbar?.getBoundingClientRect().height ?? 0) +
        (sectionNavigation?.getBoundingClientRect().height ?? 0);
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      window.scrollTo({
        top: Math.max(0, top),
        behavior: reduceMotion ? "instant" : "smooth",
      });
    };

    frame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(scrollToLocation);
    });

    return () => {
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [pathname, hash]);

  return null;
}
