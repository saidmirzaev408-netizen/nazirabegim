import { useEffect, useState } from 'react';

/**
 * Tiny dependency-free router based on the History API.
 * Routes: "/" (home), "/login", "/register".
 * Vite's dev server already falls back to index.html for unknown paths.
 */

export function usePath() {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const onChange = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onChange);
    return () => window.removeEventListener('popstate', onChange);
  }, []);

  return path;
}

/** Programmatic navigation, e.g. navigate('/login') */
export function navigate(to) {
  if (to === window.location.pathname + window.location.hash) return;
  window.history.pushState({}, '', to);
  window.dispatchEvent(new PopStateEvent('popstate'));

  // Scroll to the #hash target (if any) after the new page renders, otherwise to top
  const hash = to.split('#')[1];
  requestAnimationFrame(() => {
    const target = hash && document.getElementById(hash);
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  });
}

/** <a> that navigates without a full page reload (Ctrl/Cmd-click still opens a new tab) */
export function Link({ to, onClick, children, ...rest }) {
  const handleClick = (e) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

