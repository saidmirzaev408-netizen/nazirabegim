import { useEffect } from 'react';

/**
 * Prevents the page behind a modal / mobile menu from scrolling while `locked` is true.
 */
export default function useLockBodyScroll(locked) {
  useEffect(() => {
    if (!locked) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [locked]);
}

