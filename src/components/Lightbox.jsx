import { useEffect, useRef } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import useLockBodyScroll from '../hooks/useLockBodyScroll';

/**
 * Accessible lightbox modal.
 * - Esc closes, ←/→ navigate
 * - Focus moves into the dialog on open and is trapped inside (Tab cycles)
 * - Clicking the dark backdrop closes it
 */
export default function Lightbox({ images, index, onClose, onPrev, onNext }) {
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const image = images[index];

  useLockBodyScroll(true);

  // Focus the close button when the dialog opens
  useEffect(() => {
    closeBtnRef.current?.focus();
  }, []);

  // Keyboard controls + simple focus trap
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') onPrev();
      else if (e.key === 'ArrowRight') onNext();
      else if (e.key === 'Tab') {
        const focusable = dialogRef.current.querySelectorAll('button');
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, onPrev, onNext]);

  const navBtn =
    'absolute top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-brand-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold';

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Image ${index + 1} of ${images.length}: ${image.alt}`}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-[60] flex animate-fade-in items-center justify-center bg-brand-brown/95 p-4 sm:p-10"
    >
      <button
        ref={closeBtnRef}
        type="button"
        onClick={onClose}
        aria-label="Close gallery"
        className="absolute right-4 top-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-brand-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
      >
        <X className="h-6 w-6" aria-hidden="true" />
      </button>

      <button type="button" onClick={onPrev} aria-label="Previous image" className={`${navBtn} left-2 sm:left-6`}>
        <ChevronLeft className="h-6 w-6" aria-hidden="true" />
      </button>

      <figure key={image.id} className="flex max-h-full max-w-5xl animate-zoom-in flex-col items-center">
        <img
          src={image.src}
          alt={image.alt}
          className="max-h-[75vh] w-auto rounded-2xl object-contain shadow-2xl"
        />
        <figcaption className="mt-4 text-center text-sm text-brand-cream/90">
          {image.alt}
          <span className="ml-3 text-brand-gold-light">
            {index + 1} / {images.length}
          </span>
        </figcaption>
      </figure>

      <button type="button" onClick={onNext} aria-label="Next image" className={`${navBtn} right-2 sm:right-6`}>
        <ChevronRight className="h-6 w-6" aria-hidden="true" />
      </button>
    </div>
  );
}

