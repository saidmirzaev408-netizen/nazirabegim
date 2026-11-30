import { useEffect, useRef, useState } from 'react';

/**
 * Detects when an element enters the viewport (IntersectionObserver).
 * Used for fade-in-on-scroll animations and animated counters.
 *
 * @returns [ref, inView] – attach `ref` to the element you want to observe.
 */
export default function useInView({
  threshold = 0.15,
  rootMargin = '0px 0px -40px 0px',
  once = true,
} = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Old browsers: just show the content
    if (!('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          // Stop observing after first reveal so the animation runs only once
          if (once) observer.unobserve(entry.target);
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return [ref, inView];
}

