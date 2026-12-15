import { useEffect, useState } from 'react';

/**
 * Dependency-free router based on the History API + synchronous subscriber set
 * so single-click navigation is instant on every desktop and mobile browser.
 */
const listeners = new Set();

function notifyListeners() {
  const current = window.location.pathname;
  listeners.forEach((fn) => fn(current));
}

export function usePath() {
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const onChange = () => setPath(window.location.pathname);
    listeners.add(onChange);
    window.addEventListener('popstate', onChange);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener('popstate', onChange);
    };
  }, []);

  return path;
}

/** Programmatic navigation, e.g. navigate('/login') */
export function navigate(to) {
  const nextPath = to.split('#')[0] || '/';
  const hash = to.split('#')[1];

  if (to !== window.location.pathname + window.location.hash) {
    window.history.pushState({}, '', to);
  }
  notifyListeners();

  // Scroll to the #hash target (if any) after the new page renders, otherwise to top
  requestAnimationFrame(() => {
    const target = hash && document.getElementById(hash);
    if (target) target.scrollIntoView();
    else if (nextPath !== window.location.pathname || !hash) window.scrollTo(0, 0);
  });
}

/** <a> that navigates instantly on a single click/tap (Ctrl/Cmd-click still opens a new tab) */
export function Link({ to, onClick, children, className = '', ...rest }) {
  const handleClick = (e) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (typeof e.button === 'number' && e.button !== 0) return;
    e.preventDefault();
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} className={`cursor-pointer touch-manipulation ${className}`} {...rest}>
      {children}
    </a>
  );
}
