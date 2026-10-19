"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const SAFETY_TIMEOUT = 12000;

export function RouteProgress() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const safety = useRef<number | null>(null);

  useEffect(() => {
    setActive(false);

    if (safety.current) {
      window.clearTimeout(safety.current);
      safety.current = null;
    }
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as Element | null;
      const anchor = target?.closest?.("a");

      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");

      if (!href || href.startsWith("#")) return;

      const url = new URL(anchor.href, window.location.href);

      if (url.origin !== window.location.origin) return;
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return;
      }

      setActive(true);

      if (safety.current) window.clearTimeout(safety.current);
      safety.current = window.setTimeout(
        () => setActive(false),
        SAFETY_TIMEOUT,
      );
    };

    document.addEventListener("click", onClick, true);

    return () => {
      document.removeEventListener("click", onClick, true);

      if (safety.current) window.clearTimeout(safety.current);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 overflow-hidden"
    >
      <div
        className={
          active
            ? "route-progress-bar h-full w-full bg-accent"
            : "h-full w-full bg-transparent"
        }
      />
    </div>
  );
}
