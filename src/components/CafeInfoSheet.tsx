import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
  ShoppingBag,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import { useState } from 'react';
import { BrewdWordmark } from '@/components/brand/BrewdLogos';
import { AdaptiveSheet } from '@/components/ui/adaptive-sheet';
import { CAFE_INFO, CUSTOMER_REVIEWS, REVIEW_HIGHLIGHTS } from '@/data/cafe';
import { useCafeStatus } from '@/hooks/use-cafe-status';
import type { Locale } from '@/types/menu';

interface CafeInfoSheetProps {
  open: boolean;
  onClose: () => void;
  locale: Locale;
}

export function CafeInfoSheet({ open, onClose, locale }: CafeInfoSheetProps) {
  const isAr = locale === 'ar';
  const status = useCafeStatus(locale);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(CAFE_INFO.phoneDisplay);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <AdaptiveSheet
      open={open}
      onClose={onClose}
      size="md"
      closeLabel={isAr ? 'إغلاق معلومات الفرع' : 'Close branch info'}
      title={isAr ? 'عن قهوة بروود — Brewd' : 'About Brewd Coffee'}
      description={isAr ? 'الفيحاء، شرق الرياض' : 'Al Fayha, East Riyadh'}
      bodyClassName="px-5 py-5 space-y-5"
      footer={
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={CAFE_INFO.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-92 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
            {isAr ? 'الاتجاهات' : 'Directions'}
          </a>
          <a
            href={`tel:+${CAFE_INFO.phoneIntl}`}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-secondary/75 px-4 text-sm font-semibold text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
            {isAr ? 'اتصال مباشر' : 'Call Cafe'}
          </a>
        </div>
      }
    >
      {/* Official Brewd framed wall story quote */}
      <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-secondary/45 p-4">
        <BrewdWordmark className="h-6 w-auto text-primary" />
        <p className="mt-2.5 text-xs leading-relaxed text-foreground/90">
          “{isAr ? CAFE_INFO.storyQuote.ar : CAFE_INFO.storyQuote.en}”
        </p>
      </div>

      {/* Rating summary card */}
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-border/80 bg-background/70 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-espresso text-accent">
            <Star className="h-5 w-5 fill-accent" aria-hidden="true" />
          </div>
          <div>
            <p className="text-lg font-bold leading-none text-foreground tabular-nums">
              {CAFE_INFO.rating} <span className="text-xs font-normal text-muted-foreground">/ 5</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {isAr
                ? `بناءً على ${CAFE_INFO.reviewCount} تقييم في خرائط قوقل`
                : `Based on ${CAFE_INFO.reviewCount} Google Maps reviews`}
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-lg bg-muted px-2.5 py-1 text-xs font-semibold text-foreground tabular-nums">
          {isAr ? CAFE_INFO.priceRange.ar : CAFE_INFO.priceRange.en}
        </span>
      </div>

      {/* Key details */}
      <div className="divide-y divide-border/70 rounded-2xl border border-border/80 bg-card">
        <div className="flex items-start gap-3 p-4">
          <Clock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-accent-strong" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-foreground">
                {isAr ? 'ساعات العمل' : 'Opening Hours'}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  status.isOpen ? 'bg-success/12 text-success' : 'bg-destructive/12 text-destructive'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${status.isOpen ? 'bg-success' : 'bg-destructive'}`}
                  aria-hidden="true"
                />
                {status.label}
              </span>
            </div>
            <dl className="mt-2 space-y-1 text-xs">
              {CAFE_INFO.schedule.map((row) => {
                const isToday = row.dayIndices.includes(status.todayIndex);
                return (
                  <div
                    key={row.days.en}
                    className={`flex items-center justify-between gap-2 ${
                      isToday ? 'font-semibold text-foreground' : 'text-muted-foreground'
                    }`}
                  >
                    <dt>{isAr ? row.days.ar : row.days.en}</dt>
                    <dd className="tabular-nums">{isAr ? row.hours.ar : row.hours.en}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>

        <div className="flex items-start gap-3 p-4">
          <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-accent-strong" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">{isAr ? 'العنوان' : 'Address'}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {isAr ? CAFE_INFO.address.ar : CAFE_INFO.address.en}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground/85 tabular-nums" dir="ltr">
              <span className={isAr ? 'block text-right' : 'block text-left'}>
                Plus Code: {CAFE_INFO.plusCode}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 p-4">
          <div className="flex items-start gap-3">
            <Phone className="mt-0.5 h-4.5 w-4.5 shrink-0 text-accent-strong" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-foreground">{isAr ? 'رقم التواصل' : 'Phone'}</p>
              <p className="mt-0.5 text-xs text-muted-foreground tabular-nums" dir="ltr">
                {CAFE_INFO.phoneDisplay}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopyPhone}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            {copiedPhone ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedPhone ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Services */}
      <div className="flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted/80 px-3 py-2 text-xs font-medium text-foreground">
          <Store className="h-3.5 w-3.5 text-accent-strong" aria-hidden="true" />
          {isAr ? 'الجلوس داخل المكان' : 'Dine-in'}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted/80 px-3 py-2 text-xs font-medium text-foreground">
          <ShoppingBag className="h-3.5 w-3.5 text-accent-strong" aria-hidden="true" />
          {isAr ? 'طعام سفري' : 'Takeaway'}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted/80 px-3 py-2 text-xs font-medium text-foreground">
          <Truck className="h-3.5 w-3.5 text-accent-strong" aria-hidden="true" />
          {isAr ? 'تسليم بدون تلامس' : 'No-contact delivery'}
        </span>
      </div>

      {/* Verified Keeta delivery & pickup link */}
      {CAFE_INFO.keetaUrl && (
        <a
          href={CAFE_INFO.keetaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-secondary/55 px-4 py-3 text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold">{isAr ? 'الطلب عبر تطبيق كيتا (Keeta)' : 'Order via Keeta'}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {isAr ? CAFE_INFO.keetaMeta.ar : CAFE_INFO.keetaMeta.en}
            </p>
          </div>
          <ExternalLink className="h-4 w-4 shrink-0 text-accent-strong" aria-hidden="true" />
        </a>
      )}

      {/* Guest review highlights */}
      <div className="space-y-3 border-t border-border/70 pt-4">
        <h3 className="text-sm font-semibold text-foreground">
          {isAr ? 'ماذا يقول الزوار' : 'What guests mention'}
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {REVIEW_HIGHLIGHTS.map((tag) => (
            <span
              key={tag.ar}
              className="rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground"
            >
              {isAr ? tag.ar : tag.en}{' '}
              <span className="text-muted-foreground tabular-nums">({tag.count})</span>
            </span>
          ))}
        </div>

        <div className="space-y-2.5">
          {CUSTOMER_REVIEWS.map((review) => (
            <blockquote
              key={review.id}
              className="rounded-2xl border border-border/70 bg-background/60 p-3.5 text-xs leading-relaxed text-muted-foreground"
            >
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="font-semibold text-foreground">{review.author}</span>
                <span className="text-[11px]">{isAr ? review.dateLabel.ar : review.dateLabel.en}</span>
              </div>
              <p>{isAr ? review.quote.ar : review.quote.en}</p>
            </blockquote>
          ))}
        </div>
      </div>
    </AdaptiveSheet>
  );
}
