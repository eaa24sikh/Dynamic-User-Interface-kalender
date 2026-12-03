"use client";

import { Children, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import styles from "./MonthCarousel.module.css";

// Tre måneder ligger ved siden af hinanden. Den aktuelle måned står i midten,
// så man kan swipe eller scrolle direkte til måneden før eller efter.
export default function MonthCarousel({
  previousIso,
  currentIso,
  nextIso,
  children,
}) {
  const router = useRouter();
  const viewportRef = useRef(null);
  const scrollTimerRef = useRef(null);
  const navigatingToRef = useRef(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }

    // En ny server-rendering sætter altid den valgte måned i midten igen.
    viewport.scrollLeft = viewport.clientWidth;
    navigatingToRef.current = null;

    return () => {
      if (scrollTimerRef.current) {
        clearTimeout(scrollTimerRef.current);
      }
    };
  }, [currentIso]);

  function handleScroll() {
    if (scrollTimerRef.current) {
      clearTimeout(scrollTimerRef.current);
    }

    scrollTimerRef.current = setTimeout(() => {
      const viewport = viewportRef.current;
      if (!viewport || viewport.clientWidth === 0) {
        return;
      }

      const panel = Math.round(viewport.scrollLeft / viewport.clientWidth);
      let targetIso = null;

      if (panel === 0) {
        targetIso = previousIso;
      } else if (panel === 2) {
        targetIso = nextIso;
      }

      if (!targetIso || targetIso === navigatingToRef.current) {
        return;
      }

      navigatingToRef.current = targetIso;
      router.replace(`/?dato=${targetIso}`, { scroll: false });
    }, 120);
  }

  return (
    <div
      ref={viewportRef}
      className={styles.viewport}
      onScroll={handleScroll}
      aria-label="Skift måned"
    >
      <div className={styles.track}>
        {Children.map(children, (child) => (
          <div className={styles.slide}>{child}</div>
        ))}
      </div>
    </div>
  );
}
