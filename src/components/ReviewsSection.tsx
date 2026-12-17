import { ExternalLink, MapPin, Star } from 'lucide-react';
import { CAFE_INFO, CUSTOMER_REVIEWS, REVIEW_HIGHLIGHTS } from '@/data/cafe';
import type { Locale } from '@/types/menu';

interface ReviewsSectionProps {
  locale: Locale;
}

export function ReviewsSection({ locale }: ReviewsSectionProps) {
  const isAr = locale === 'ar';

  return (
    <section aria-labelledby="reviews-heading" className="mt-12 border-t border-border/80 pt-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-accent-strong">
            {isAr ? 'آراء ضيوفنا على خرائط قوقل' : 'VERIFIED ON GOOGLE MAPS'}
          </p>
          <h2 id="reviews-heading" className="font-display mt-1 text-2xl font-bold text-primary">
            {isAr ? 'تقييم ٤.٨ من ٥٠٩ زائر' : 'Rated 4.8 by 509 guests'}
          </h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {REVIEW_HIGHLIGHTS.map((chip) => (
              <span
                key={chip.ar}
                className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground"
              >
                {isAr ? chip.ar : chip.en}{' '}
                <span className="text-muted-foreground tabular-nums">{chip.count}</span>
              </span>
            ))}
          </div>
        </div>

        <a
          href={CAFE_INFO.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 self-start rounded-xl border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring sm:self-auto"
        >
          <MapPin className="h-3.5 w-3.5 text-accent-strong" aria-hidden="true" />
          {isAr ? 'عرض جميع التقييمات' : 'Read all reviews'}
          <ExternalLink className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
        </a>
      </div>

      <div className="mt-5 grid gap-3.5 md:grid-cols-3">
        {CUSTOMER_REVIEWS.map((review) => (
          <figure
            key={review.id}
            className="flex flex-col justify-between rounded-2xl border border-border/75 bg-card p-4.5 shadow-card"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-0.5 text-accent" aria-label={`${review.rating} / 5`}>
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <Star key={idx} className="h-3.5 w-3.5 fill-accent" aria-hidden="true" />
                  ))}
                </div>
                <span className="text-[11px] text-muted-foreground">
                  {isAr ? review.dateLabel.ar : review.dateLabel.en}
                </span>
              </div>

              <blockquote className="mt-3 text-[13px] leading-relaxed text-foreground/90">
                “{isAr ? review.quote.ar : review.quote.en}”
              </blockquote>
            </div>

            <figcaption className="mt-4 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-foreground">{review.author}</p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {isAr ? review.role.ar : review.role.en}
                </p>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
