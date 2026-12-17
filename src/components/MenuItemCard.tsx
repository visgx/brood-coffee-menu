import { Flame, Minus, Plus, Snowflake, Sparkles, Star } from 'lucide-react';
import { BrewdMonogram } from '@/components/brand/BrewdLogos';
import { formatCalories, formatPrice } from '@/lib/format';
import type { Locale, MenuItem } from '@/types/menu';

interface MenuItemCardProps {
  item: MenuItem;
  locale: Locale;
  quantityInCart: number;
  onSelect: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
  onQuickDecrement: (item: MenuItem) => void;
}

function getEyebrow(item: MenuItem, locale: Locale): { label: string; kind: 'rank' | 'top' | 'sig' | 'temp' } | null {
  const isAr = locale === 'ar';
  if (item.rankBadge) {
    return {
      label: isAr ? item.rankBadge.ar : item.rankBadge.en,
      kind: item.tags.includes('top-rated') ? 'top' : 'rank',
    };
  }
  if (item.tags.includes('signature')) {
    return { label: isAr ? 'مختار بروود' : 'Brewd pick', kind: 'sig' };
  }
  if (item.tags.includes('iced')) {
    return { label: isAr ? 'بارد' : 'Iced', kind: 'temp' };
  }
  if (item.tags.includes('hot')) {
    return { label: isAr ? 'ساخن' : 'Hot', kind: 'temp' };
  }
  return null;
}

export function MenuItemCard({
  item,
  locale,
  quantityInCart,
  onSelect,
  onQuickAdd,
  onQuickDecrement,
}: MenuItemCardProps) {
  const isAr = locale === 'ar';
  const name = isAr ? item.name.ar : item.name.en;
  const secondaryName = isAr ? item.name.en : item.name.ar;
  const description = isAr ? item.description.ar : item.description.en;
  const eyebrow = getEyebrow(item, locale);
  const isPriced = item.price !== null;
  const isBox = item.categoryId === 'boxes';

  return (
    <article
      className={`group relative flex items-stretch gap-3.5 rounded-2xl border bg-card p-3.5 shadow-card transition-colors duration-200 hover:border-primary/50 sm:gap-4 sm:p-4 ${
        item.isDessert ? 'border-primary/20' : 'border-border/85'
      }`}
    >
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          {eyebrow && (
            <span
              className={
                eyebrow.kind === 'temp'
                  ? 'inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground'
                  : 'inline-flex items-center gap-1 text-[11px] font-semibold text-accent-strong'
              }
            >
              {eyebrow.kind === 'top' && <Star className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />}
              {(eyebrow.kind === 'rank' || eyebrow.kind === 'sig') && (
                <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
              )}
              {eyebrow.kind === 'temp' && item.tags.includes('iced') && (
                <Snowflake className="h-3 w-3 shrink-0" aria-hidden="true" />
              )}
              {eyebrow.kind === 'temp' && item.tags.includes('hot') && (
                <Flame className="h-3 w-3 shrink-0" aria-hidden="true" />
              )}
              {eyebrow.label}
            </span>
          )}

          <h3 className="mt-1 text-base font-semibold leading-snug text-card-foreground">
            <button
              type="button"
              onClick={() => onSelect(item)}
              className="cursor-pointer text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring after:absolute after:inset-0 after:rounded-2xl"
            >
              {name}
            </button>
          </h3>

          <p
            className={
              isAr
                ? 'text-right text-xs text-muted-foreground/85'
                : 'text-left text-xs text-muted-foreground/85'
            }
            dir={isAr ? 'ltr' : 'rtl'}
          >
            {secondaryName}
          </p>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {description}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span
              className={
                isPriced
                  ? 'text-base font-bold text-primary tabular-nums'
                  : 'rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground'
              }
            >
              {formatPrice(item.price, locale)}
            </span>
            {item.priceNote && (
              <span className="text-[11px] font-medium text-muted-foreground">
                ({isAr ? item.priceNote.ar : item.priceNote.en})
              </span>
            )}
            {item.calories !== undefined && (
              <span className="text-xs text-muted-foreground tabular-nums">
                {formatCalories(item.calories, locale)}
              </span>
            )}
          </div>

          <div className="relative z-10 flex shrink-0 items-center">
            {quantityInCart > 0 ? (
              <div className="inline-flex items-center gap-1 rounded-full bg-primary p-0.5 text-primary-foreground shadow-sm">
                <button
                  type="button"
                  onClick={() => onQuickDecrement(item)}
                  aria-label={isAr ? `تقليل كمية ${name}` : `Decrease ${name} quantity`}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring active:scale-95"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span
                  className="min-w-5 text-center text-xs font-bold tabular-nums"
                  aria-live="polite"
                  aria-label={isAr ? `الكمية ${quantityInCart}` : `Quantity ${quantityInCart}`}
                >
                  {quantityInCart}
                </span>
                <button
                  type="button"
                  onClick={() => onQuickAdd(item)}
                  aria-label={isAr ? `زيادة كمية ${name}` : `Increase ${name} quantity`}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onQuickAdd(item)}
                aria-label={isAr ? `إضافة ${name} إلى السلة` : `Add ${name} to cart`}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-primary/25 bg-secondary/75 text-primary transition-colors duration-150 hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {item.image ? (
        <div
          className={`relative aspect-square w-25 shrink-0 self-center overflow-hidden rounded-xl bg-muted sm:w-28 ${
            item.isDessert ? 'ring-1 ring-primary/18' : ''
          }`}
        >
          <img
            src={item.image}
            alt={name}
            width={224}
            height={224}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.05]"
          />
          {item.isDessert && (
            <span
              aria-hidden="true"
              className="bg-parchment-brewd pointer-events-none absolute inset-x-0 bottom-0 h-1.5 border-t border-primary/20 opacity-90"
            />
          )}
        </div>
      ) : isBox ? (
        <div
          aria-hidden="true"
          className="relative flex aspect-square w-22 shrink-0 flex-col items-center justify-center self-center overflow-hidden rounded-xl border border-primary/30 bg-espresso text-espresso-foreground sm:w-24"
        >
          <BrewdMonogram className="h-7 w-auto text-accent" />
          <span className="mt-1 text-sm font-bold tracking-wider tabular-nums" dir="ltr">
            1 L
          </span>
          <span className="bg-leopard-strip absolute inset-x-0 bottom-0 h-1" />
        </div>
      ) : item.isDessert ? (
        <div
          aria-hidden="true"
          className="bg-parchment-brewd relative flex aspect-square w-22 shrink-0 items-center justify-center self-center overflow-hidden rounded-xl border border-primary/25 p-2 sm:w-24"
        >
          <div className="flex h-full w-full items-center justify-center rounded-lg border border-dashed border-primary/35 bg-[#faf6ef]/75">
            <BrewdMonogram className="h-8 w-auto text-[#71282f]/80" />
          </div>
        </div>
      ) : null}
    </article>
  );
}

interface FeaturedMenuCardProps {
  item: MenuItem;
  locale: Locale;
  quantityInCart: number;
  onSelect: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
}

export function FeaturedMenuCard({
  item,
  locale,
  quantityInCart,
  onSelect,
  onQuickAdd,
}: FeaturedMenuCardProps) {
  const isAr = locale === 'ar';
  const name = isAr ? item.name.ar : item.name.en;
  const note = item.tastingNotes
    ? isAr
      ? item.tastingNotes.ar
      : item.tastingNotes.en
    : isAr
      ? item.name.en
      : item.name.ar;
  const badgeText = item.rankBadge
    ? isAr
      ? item.rankBadge.ar
      : item.rankBadge.en
    : isAr
      ? 'مختار بروود'
      : 'Brewd Pick';

  if (!item.image) return null;

  return (
    <article className="group relative flex w-54 shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card transition-colors duration-200 hover:border-primary/50 sm:w-60">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <img
          src={item.image}
          alt={name}
          width={400}
          height={300}
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.05]"
        />
        <span className="absolute top-2.5 start-2.5 inline-flex items-center gap-1 rounded-full bg-espresso/90 px-2.5 py-1 text-[11px] font-medium text-espresso-foreground backdrop-blur-sm">
          <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
          {badgeText}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <h3 className="text-base font-semibold leading-snug text-card-foreground">
            <button
              type="button"
              onClick={() => onSelect(item)}
              className="cursor-pointer text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring after:absolute after:inset-0"
            >
              {name}
            </button>
          </h3>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{note}</p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span
            className={
              item.price !== null
                ? 'text-sm font-bold text-primary tabular-nums'
                : 'text-xs font-medium text-muted-foreground'
            }
          >
            {formatPrice(item.price, locale)}
          </span>
          <button
            type="button"
            onClick={() => onQuickAdd(item)}
            aria-label={isAr ? `إضافة ${name} إلى السلة` : `Add ${name} to cart`}
            className="relative z-10 inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1 rounded-full bg-primary px-2.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95"
          >
            {quantityInCart > 0 ? (
              <span className="tabular-nums">{quantityInCart}</span>
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
