import { useEffect, useState } from 'react';

/**
 * Scroll-spy: returns the id of the section currently in the middle of the viewport.
 * Used by the Navbar to highlight the active link.
 *
 * @param {string[]} ids – section ids (must be a stable array, e.g. defined at module scope)
 */
export default function useScrollSpy(ids) {
  const [activeId, setActiveId] = useState(ids[0]);

  useEffect(() => {
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!elements.length || !('IntersectionObserver' in window)) return;

    // The negative root margins create a thin "trigger line" around the middle of the screen
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids]);

  return activeId;
}

