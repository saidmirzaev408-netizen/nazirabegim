import { useEffect, useState } from 'react';

/**
 * Rock-solid dependency-free router.
 * Tracks `currentPath` in memory AND syncs with the History API inside try/catch,
 * so single-click navigation ALWAYS works even in strict mobile browsers or iframes.
 */
function normalizePath(p) {
  if (!p || p === '/') return '/';
  const cleaned = p.replace(/\/+$/, '');
  return cleaned || '/';
}

let currentPath =
  typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/';

const listeners = new Set();

function emit(nextPath) {
  currentPath = normalizePath(nextPath);
  listeners.forEach((fn) => fn(currentPath));
}

export function usePath() {
  const [path, setPath] = useState(() => currentPath);

  useEffect(() => {
    const onEmit = (next) => setPath(next);
    const onPopState = () => {
      currentPath = normalizePath(window.location.pathname);
      setPath(currentPath);
    };

    listeners.add(onEmit);
    window.addEventListener('popstate', onPopState);
    return () => {
      listeners.delete(onEmit);
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  return path;
}

/** Programmatic navigation, e.g. navigate('/login') */
export function navigate(to) {
  const [rawPath, hash] = String(to || '/').split('#');
  const nextPath = normalizePath(rawPath || '/');

  try {
    if (to !== window.location.pathname + window.location.hash) {
      window.history.pushState({}, '', to);
    }
  } catch {
    // Fallback to in-memory route if pushState is restricted by browser/iframe
  }

  emit(nextPath);

  requestAnimationFrame(() => {
    const target = hash && document.getElementById(hash);
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  });
}

/** <a> that navigates immediately on a single click/tap */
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
