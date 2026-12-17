import { Check, Coffee, Info, Minus, Plus, Sparkles, X } from 'lucide-react';
import { useEffect, useId, useMemo, useState } from 'react';
import { BrewdWordmark } from '@/components/brand/BrewdLogos';
import { AdaptiveSheet } from '@/components/ui/adaptive-sheet';
import { ALLERGEN_LABELS } from '@/data/cafe';
import { formatCalories, formatPrice } from '@/lib/format';
import type { Locale, MenuItem, SelectedOption } from '@/types/menu';

interface ItemDetailSheetProps {
  item: MenuItem | null;
  locale: Locale;
  onClose: () => void;
  onAddToCart: (item: MenuItem, quantity: number, options: SelectedOption[], note: string) => void;
}

export function ItemDetailSheet({ item, locale, onClose, onAddToCart }: ItemDetailSheetProps) {
  const isAr = locale === 'ar';
  const noteId = useId();
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [singleSelections, setSingleSelections] = useState<Record<string, string>>({});
  const [multiSelections, setMultiSelections] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (!item) return;
    setQuantity(1);
    setNote('');
    const singles: Record<string, string> = {};
    const multis: Record<string, string[]> = {};
    for (const group of item.optionGroups ?? []) {
      if (group.type === 'single') {
        singles[group.id] = group.defaultChoiceId ?? group.choices[0]?.id ?? '';
      } else {
        multis[group.id] = [];
      }
    }
    setSingleSelections(singles);
    setMultiSelections(multis);
  }, [item]);

  const { selectedOptions, unitPrice, totalCalories } = useMemo(() => {
    if (!item) return { selectedOptions: [] as SelectedOption[], unitPrice: null as number | null, totalCalories: undefined as number | undefined };
    const picked: SelectedOption[] = [];
    let deltaPrice = 0;
    let deltaCals = 0;

    for (const group of item.optionGroups ?? []) {
      if (group.type === 'single') {
        const chosenId = singleSelections[group.id];
        const choice = group.choices.find((c) => c.id === chosenId);
        if (choice) {
          picked.push({
            groupId: group.id,
            groupLabel: group.label,
            choiceId: choice.id,
            choiceLabel: choice.label,
            priceDelta: choice.priceDelta,
          });
          deltaPrice += choice.priceDelta;
          deltaCals += choice.caloriesDelta ?? 0;
        }
      } else {
        const chosenIds = multiSelections[group.id] ?? [];
        for (const cid of chosenIds) {
          const choice = group.choices.find((c) => c.id === cid);
          if (choice) {
            picked.push({
              groupId: group.id,
              groupLabel: group.label,
              choiceId: choice.id,
              choiceLabel: choice.label,
              priceDelta: choice.priceDelta,
            });
            deltaPrice += choice.priceDelta;
            deltaCals += choice.caloriesDelta ?? 0;
          }
        }
      }
    }

    return {
      selectedOptions: picked,
      unitPrice: item.price !== null ? item.price + deltaPrice : null,
      totalCalories: item.calories !== undefined ? Math.max(0, item.calories + deltaCals) : undefined,
    };
  }, [item, singleSelections, multiSelections]);

  const toggleMulti = (groupId: string, choiceId: string) => {
    setMultiSelections((prev) => {
      const current = prev[groupId] ?? [];
      const exists = current.includes(choiceId);
      return {
        ...prev,
        [groupId]: exists ? current.filter((id) => id !== choiceId) : [...current, choiceId],
      };
    });
  };

  const handleSubmit = () => {
    if (!item) return;
    onAddToCart(item, quantity, selectedOptions, note.trim());
    onClose();
  };

  const title = item ? (isAr ? item.name.ar : item.name.en) : '';

  return (
    <AdaptiveSheet
      open={Boolean(item)}
      onClose={onClose}
      size="md"
      hideHeader
      ariaLabel={title}
      closeLabel={isAr ? 'إغلاق تفاصيل الصنف' : 'Close item details'}
      bodyClassName="pb-6"
      footer={
        item ? (
          <div className="flex items-center gap-3">
            <div className="inline-flex h-12 shrink-0 items-center rounded-xl border border-border bg-muted/60 p-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label={isAr ? 'تقليل الكمية' : 'Decrease quantity'}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-foreground transition-colors hover:bg-card disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="min-w-8 text-center text-base font-bold tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label={isAr ? 'زيادة الكمية' : 'Increase quantity'}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-foreground transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex h-12 flex-1 cursor-pointer items-center justify-between gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.99]"
            >
              <span>{isAr ? 'إضافة إلى السلة' : 'Add to bag'}</span>
              <span className="font-bold tabular-nums">
                {unitPrice !== null ? formatPrice(unitPrice * quantity, locale) : formatPrice(null, locale)}
              </span>
            </button>
          </div>
        ) : undefined
      }
    >
      {item && (
        <div>
          {/* Hero photo (or compact header bar when no photo yet) */}
          {item.image ? (
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
              <img src={item.image} alt={title} className="h-full w-full object-cover" />
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 to-transparent"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label={isAr ? 'إغلاق' : 'Close'}
                className="absolute top-3 end-3 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-card/92 text-foreground shadow-md backdrop-blur-sm transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95"
              >
                <X className="h-4.5 w-4.5" aria-hidden="true" />
              </button>

              {(item.rankBadge || item.tags.includes('signature')) && (
                <span className="absolute bottom-3 start-4 inline-flex items-center gap-1.5 rounded-full bg-espresso/90 px-3 py-1 text-xs font-medium text-espresso-foreground backdrop-blur-sm">
                  <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  {item.rankBadge
                    ? isAr
                      ? item.rankBadge.ar
                      : item.rankBadge.en
                    : isAr
                      ? 'مختار بروود'
                      : 'Brewd signature'}
                </span>
              )}
              {item.tags.includes('seasonal') && (
                <span aria-hidden="true" className="bg-leopard-strip absolute inset-x-0 bottom-0 h-1" />
              )}
            </div>
          ) : (
            <div
              className={`flex items-center justify-between border-b border-border/70 px-5 py-4 ${
                item.isDessert ? 'bg-parchment-brewd' : 'bg-secondary/50'
              }`}
            >
              {item.rankBadge ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-card/90 px-2.5 py-1 text-xs font-semibold text-accent-strong">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {isAr ? item.rankBadge.ar : item.rankBadge.en}
                </span>
              ) : (
                <BrewdWordmark className="h-6 w-auto text-[#71282f] dark:text-[#d4a373]" />
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label={isAr ? 'إغلاق' : 'Close'}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-card text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="space-y-5 px-5 pt-5">
            {/* Title & meta */}
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-xl font-bold leading-snug text-foreground">{title}</h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {isAr ? item.name.en : item.name.ar}
                  </p>
                </div>
                <div className="shrink-0 text-end">
                  <span className="block text-lg font-bold text-primary tabular-nums">
                    {formatPrice(item.price, locale)}
                  </span>
                  {item.priceNote && (
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {isAr ? item.priceNote.ar : item.priceNote.en}
                    </span>
                  )}
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {isAr ? item.description.ar : item.description.en}
              </p>

              <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                {totalCalories !== undefined && (
                  <span className="rounded-lg bg-muted px-2.5 py-1 font-medium tabular-nums">
                    {formatCalories(totalCalories, locale)}
                  </span>
                )}
                {item.caffeineMg !== undefined && item.caffeineMg > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1 font-medium tabular-nums">
                    <Coffee className="h-3 w-3" aria-hidden="true" />
                    {isAr ? `${item.caffeineMg} ملغ كافيين` : `${item.caffeineMg} mg caffeine`}
                  </span>
                )}
                {item.source === 'seasonal' && (
                  <span className="rounded-lg bg-secondary px-2.5 py-1 font-medium text-secondary-foreground">
                    {isAr ? 'إصدار الفرع · السعر عند الباريستا' : 'In-store special · Ask barista'}
                  </span>
                )}
                {item.tastingNotes && (
                  <span className="rounded-lg border border-border px-2.5 py-1 font-medium text-foreground/85">
                    {isAr ? item.tastingNotes.ar : item.tastingNotes.en}
                  </span>
                )}
              </div>
            </div>

            {/* Option groups */}
            {item.optionGroups?.map((group) => (
              <fieldset key={group.id} className="space-y-2 border-t border-border/70 pt-4">
                <div className="flex items-center justify-between gap-2">
                  <legend className="text-sm font-semibold text-foreground">
                    {isAr ? group.label.ar : group.label.en}
                  </legend>
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {group.required
                      ? isAr
                        ? 'مطلوب · اختر واحداً'
                        : 'Required · Choose 1'
                      : isAr
                        ? 'اختياري'
                        : 'Optional'}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {group.choices.map((choice) => {
                    const isSelected =
                      group.type === 'single'
                        ? singleSelections[group.id] === choice.id
                        : (multiSelections[group.id] ?? []).includes(choice.id);

                    return (
                      <button
                        key={choice.id}
                        type="button"
                        role={group.type === 'single' ? 'radio' : 'checkbox'}
                        aria-checked={isSelected}
                        onClick={() => {
                          if (group.type === 'single') {
                            setSingleSelections((prev) => ({ ...prev, [group.id]: choice.id }));
                          } else {
                            toggleMulti(group.id, choice.id);
                          }
                        }}
                        className={`flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring ${
                          isSelected
                            ? 'border-primary bg-secondary/55 text-foreground'
                            : 'border-border/80 bg-background/50 text-foreground hover:bg-muted/60'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className={`flex h-5 w-5 shrink-0 items-center justify-center border transition-colors ${
                              group.type === 'single' ? 'rounded-full' : 'rounded-md'
                            } ${
                              isSelected
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-muted-foreground/45 bg-card'
                            }`}
                          >
                            {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                          </span>
                          <span className="text-sm font-medium">
                            {isAr ? choice.label.ar : choice.label.en}
                          </span>
                        </div>

                        {choice.priceDelta > 0 && (
                          <span className="shrink-0 text-xs font-semibold text-muted-foreground tabular-nums">
                            +{formatPrice(choice.priceDelta, locale)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}

            {/* Special note */}
            <div className="border-t border-border/70 pt-4">
              <label htmlFor={noteId} className="mb-1.5 block text-sm font-semibold text-foreground">
                {isAr ? 'ملاحظات خاصة (اختياري)' : 'Special instructions (Optional)'}
              </label>
              <textarea
                id={noteId}
                rows={2}
                maxLength={140}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  isAr ? 'مثال: سكر أقل، ثلج خفيف، أو حار جداً...' : 'e.g. Less ice, extra hot, or no sugar...'
                }
                className="w-full resize-none rounded-xl border border-border bg-input px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
              />
            </div>

            {/* Allergens */}
            {item.allergens && item.allergens.length > 0 && (
              <p className="flex items-start gap-2 rounded-xl bg-muted/65 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-foreground">
                    {isAr ? 'مسببات الحساسية: ' : 'Allergens: '}
                  </strong>
                  {item.allergens.map((a) => (isAr ? ALLERGEN_LABELS[a].ar : ALLERGEN_LABELS[a].en)).join(isAr ? '، ' : ', ')}
                </span>
              </p>
            )}
          </div>
        </div>
      )}
    </AdaptiveSheet>
  );
}
