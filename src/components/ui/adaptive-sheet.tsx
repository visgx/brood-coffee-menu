import { AnimatePresence, motion, type PanInfo, useDragControls, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';

/**
 * Adapted from 21st.dev `adit-firdaus/sheet` (Adaptive Sheet).
 * Renders as a swipe-to-dismiss bottom sheet with a grabber on mobile viewports,
 * and transitions to a centered dialog (or edge drawer) on desktop.
 * Implements WCAG 2.2 dialog semantics: focus transfer, focus trap, Escape key,
 * opener focus restoration, scroll lock, and safe-area padding.
 */
interface AdaptiveSheetProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  ariaLabel?: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  desktopMode?: 'dialog' | 'drawer';
  grabber?: boolean;
  showCloseButton?: boolean;
  closeLabel?: string;
  className?: string;
  bodyClassName?: string;
  hideHeader?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<AdaptiveSheetProps['size']>, string> = {
  sm: 'md:max-w-md',
  md: 'md:max-w-lg',
  lg: 'md:max-w-2xl',
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function AdaptiveSheet({
  open,
  onClose,
  title,
  ariaLabel,
  description,
  children,
  footer,
  size = 'md',
  desktopMode = 'dialog',
  grabber = true,
  showCloseButton = true,
  closeLabel = 'إغلاق',
  className,
  bodyClassName,
  hideHeader = false,
}: AdaptiveSheetProps) {
  const id = useId();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const prefersReducedMotion = useReducedMotion();
  const dragControls = useDragControls();
  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const presentation = !isDesktop ? 'sheet' : desktopMode;

  useEffect(() => {
    if (!open) return;

    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const raf = requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const firstFocusable = panel.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      if (firstFocusable) {
        firstFocusable.focus({ preventScroll: true });
      } else {
        panel.focus({ preventScroll: true });
      }
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
        return;
      }

      if (event.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
          (el) => el.offsetParent !== null
        );
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey) {
          if (document.activeElement === first || !panelRef.current.contains(document.activeElement)) {
            event.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !panelRef.current.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      openerRef.current?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  const handleDragEnd = useCallback(
    (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const height = panelRef.current?.offsetHeight ?? 400;
      if (info.offset.y > height * 0.28 || info.velocity.y > 480) {
        onClose();
      }
    },
    [onClose]
  );

  if (typeof document === 'undefined') return null;

  const enterDuration = prefersReducedMotion ? 0 : presentation === 'sheet' ? 0.34 : 0.26;
  const exitDuration = prefersReducedMotion ? 0 : 0.18;

  const panelMotion =
    presentation === 'sheet'
      ? {
          initial: { y: '100%' },
          animate: { y: 0, transition: { duration: enterDuration, ease: [0.32, 0.72, 0, 1] as const } },
          exit: { y: '100%', transition: { duration: exitDuration, ease: [0.4, 0, 1, 1] as const } },
        }
      : presentation === 'drawer'
        ? {
            initial: { x: document.dir === 'rtl' ? '-100%' : '100%' },
            animate: { x: 0, transition: { duration: enterDuration, ease: [0.32, 0.72, 0, 1] as const } },
            exit: {
              x: document.dir === 'rtl' ? '-100%' : '100%',
              transition: { duration: exitDuration, ease: [0.4, 0, 1, 1] as const },
            },
          }
        : {
            initial: { opacity: 0, scale: 0.96, y: 12 },
            animate: { opacity: 1, scale: 1, y: 0, transition: { duration: enterDuration, ease: [0.32, 0.72, 0, 1] as const } },
            exit: { opacity: 0, scale: 0.97, y: 8, transition: { duration: exitDuration, ease: [0.4, 0, 1, 1] as const } },
          };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className={cn(
            'fixed inset-0 z-50 flex',
            presentation === 'sheet' && 'items-end justify-center',
            presentation === 'dialog' && 'items-center justify-center p-4 md:p-6',
            presentation === 'drawer' && 'items-stretch justify-end'
          )}
        >
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#11100e]/60 backdrop-blur-[3px]"
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={!title ? ariaLabel : undefined}
            aria-labelledby={title ? `${id}-title` : undefined}
            aria-describedby={description ? `${id}-desc` : undefined}
            tabIndex={-1}
            drag={presentation === 'sheet' && !prefersReducedMotion ? 'y' : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.06, bottom: 0.45 }}
            onDragEnd={presentation === 'sheet' ? handleDragEnd : undefined}
            initial={panelMotion.initial}
            animate={panelMotion.animate}
            exit={panelMotion.exit}
            className={cn(
              'relative z-10 flex w-full flex-col overflow-hidden border border-border/80 bg-card text-card-foreground shadow-2xl outline-none',
              presentation === 'sheet' && 'max-h-[92dvh] rounded-t-[24px] border-b-0',
              presentation === 'dialog' && cn('max-h-[88dvh] rounded-[24px]', SIZE_CLASSES[size]),
              presentation === 'drawer' && 'h-full max-w-md rounded-none border-y-0 border-e-0',
              className
            )}
          >
            {grabber && presentation === 'sheet' && (
              <div
                onPointerDown={(e) => dragControls.start(e)}
                className="flex shrink-0 cursor-grab touch-none justify-center pt-3 pb-2 active:cursor-grabbing"
              >
                <span className="h-1.5 w-11 rounded-full bg-muted-foreground/30" aria-hidden="true" />
              </div>
            )}

            {!hideHeader && (title || description || showCloseButton) && (
              <header className="flex shrink-0 items-start justify-between gap-3 border-b border-border/70 px-5 py-4">
                <div className="min-w-0 flex-1">
                  {title && (
                    <h2 id={`${id}-title`} className="text-lg font-semibold leading-snug text-foreground">
                      {title}
                    </h2>
                  )}
                  {description && (
                    <p id={`${id}-desc`} className="mt-0.5 text-sm text-muted-foreground">
                      {description}
                    </p>
                  )}
                </div>
                {showCloseButton && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={closeLabel}
                    className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-muted/80 text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95"
                  >
                    <X className="h-4.5 w-4.5" aria-hidden="true" />
                  </button>
                )}
              </header>
            )}

            <div className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain', bodyClassName)}>
              {children}
            </div>

            {footer && (
              <footer className="shrink-0 border-t border-border/70 bg-card/95 px-5 pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] backdrop-blur-sm">
                {footer}
              </footer>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
