import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import { formatPrice } from '@/lib/format';
import type { Locale } from '@/types/menu';

interface FloatingCartBarProps {
  count: number;
  total: number;
  hasUnpriced?: boolean;
  locale: Locale;
  onOpen: () => void;
}

export function FloatingCartBar({ count, total, hasUnpriced = false, locale, onOpen }: FloatingCartBarProps) {
  const isAr = locale === 'ar';
  const prefersReducedMotion = useReducedMotion();
  const totalText = hasUnpriced
    ? total > 0
      ? `${formatPrice(total, locale)} +`
      : formatPrice(null, locale)
    : formatPrice(total, locale);

  return (
    <div className="print-hidden pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-lg">
        <AnimatePresence>
          {count > 0 && (
            <motion.button
              type="button"
              onClick={onOpen}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.32, 0.72, 0, 1] }}
              className="pointer-events-auto relative flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 overflow-hidden rounded-2xl bg-espresso px-4 py-3 text-espresso-foreground shadow-float ring-1 ring-white/15 transition-transform hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.985]"
              aria-label={
                isAr
                  ? `عرض السلة، ${count} أصناف، الإجمالي ${totalText}`
                  : `View bag, ${count} items, total ${totalText}`
              }
            >
              <span aria-hidden="true" className="bg-leopard-strip absolute inset-x-0 top-0 h-[3px]" />
              <div className="flex items-center gap-3">
                <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-xl bg-accent px-2 text-sm font-bold text-accent-foreground tabular-nums">
                  {count}
                </span>
                <span className="inline-flex items-center gap-2 text-sm font-semibold sm:text-base">
                  <ShoppingBag className="h-4 w-4 text-accent" aria-hidden="true" />
                  {isAr ? 'عرض سلة الطلب' : 'View your order'}
                </span>
              </div>

              <span className="text-base font-bold tabular-nums text-espresso-foreground">{totalText}</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
