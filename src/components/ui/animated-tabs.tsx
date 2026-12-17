import { AnimatePresence, motion, type Transition, useReducedMotion } from 'framer-motion';
import {
  Children,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useId,
  useState,
} from 'react';
import { cn } from '@/lib/utils';

/**
 * Adapted from 21st.dev `ibelick/animated-tabs` (Motion Primitives).
 * Supports both controlled (`value`) and uncontrolled (`defaultValue`) modes,
 * RTL layouts, and `prefers-reduced-motion`.
 */
type TabChildProps = {
  'data-id': string;
  className?: string;
  children?: ReactNode;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
};

interface AnimatedTabsProps {
  children: ReactElement<TabChildProps>[] | ReactElement<TabChildProps>;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (newActiveId: string) => void;
  indicatorClassName?: string;
  transition?: Transition;
}

export function AnimatedTabs({
  children,
  value,
  defaultValue = null,
  onValueChange,
  indicatorClassName,
  transition = { type: 'spring', bounce: 0.16, duration: 0.34 },
}: AnimatedTabsProps) {
  const [internalId, setInternalId] = useState<string | null>(defaultValue);
  const uniqueId = useId();
  const prefersReducedMotion = useReducedMotion();

  const activeId = value !== undefined ? value : internalId;

  const handleSelect = (id: string) => {
    if (value === undefined) {
      setInternalId(id);
    }
    onValueChange?.(id);
  };

  return (
    <>
      {Children.map(children, (child) => {
        if (!isValidElement<TabChildProps>(child)) return null;
        const id = child.props['data-id'];
        const isActive = activeId === id;

        return cloneElement(
          child,
          {
            key: id,
            className: cn('relative inline-flex items-center justify-center', child.props.className),
            'aria-selected': isActive,
            'data-checked': isActive ? 'true' : 'false',
            onClick: (e: React.MouseEvent<HTMLElement>) => {
              child.props.onClick?.(e);
              handleSelect(id);
            },
          } as Partial<TabChildProps>,
          <>
            <AnimatePresence initial={false}>
              {isActive && (
                <motion.span
                  layoutId={prefersReducedMotion ? undefined : `tab-indicator-${uniqueId}`}
                  aria-hidden="true"
                  className={cn('pointer-events-none absolute inset-0', indicatorClassName)}
                  transition={prefersReducedMotion ? { duration: 0 } : transition}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0.9 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: prefersReducedMotion ? 0 : 0.15 } }}
                />
              )}
            </AnimatePresence>
            <span className="relative z-10 inline-flex items-center gap-1.5">{child.props.children}</span>
          </>
        );
      })}
    </>
  );
}
