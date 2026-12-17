import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ReceiptText,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useId, useState } from 'react';
import { BrewdMonogram, BrewdWordmark } from '@/components/brand/BrewdLogos';
import { AdaptiveSheet } from '@/components/ui/adaptive-sheet';
import { AnimatedTabs } from '@/components/ui/animated-tabs';
import { CAFE_INFO } from '@/data/cafe';
import { buildWhatsAppOrderUrl, formatPrice } from '@/lib/format';
import type { CartItem, Locale, OrderMode } from '@/types/menu';

interface CartSheetProps {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  items: CartItem[];
  tableNumber: string;
  onTableNumberChange: (val: string) => void;
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
}

export function CartSheet({
  open,
  onClose,
  locale,
  items,
  tableNumber,
  onTableNumberChange,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartSheetProps) {
  const isAr = locale === 'ar';
  const tableId = useId();
  const noteId = useId();
  const [orderMode, setOrderMode] = useState<OrderMode>('dine-in');
  const [orderNote, setOrderNote] = useState('');
  const [showBaristaPass, setShowBaristaPass] = useState(false);
  const [copied, setCopied] = useState(false);

  const totalCount = items.reduce((sum, entry) => sum + entry.quantity, 0);
  const knownTotal = items.reduce(
    (sum, entry) => sum + (entry.unitPrice !== null ? entry.unitPrice * entry.quantity : 0),
    0
  );
  const hasUnpriced = items.some((entry) => entry.unitPrice === null);

  const formattedTotalLabel = hasUnpriced
    ? knownTotal > 0
      ? `${formatPrice(knownTotal, locale)} +`
      : formatPrice(null, locale)
    : formatPrice(knownTotal, locale);

  const whatsappUrl = buildWhatsAppOrderUrl({
    phoneIntl: CAFE_INFO.phoneIntl,
    items,
    knownTotal,
    hasUnpriced,
    orderMode,
    tableNumber,
    orderNote,
    locale,
  });

  const handleCopySummary = async () => {
    const plain = items
      .map((entry) => {
        const name = isAr ? entry.item.name.ar : entry.item.name.en;
        const opts = entry.selectedOptions.map((o) => (isAr ? o.choiceLabel.ar : o.choiceLabel.en)).join(', ');
        const line =
          entry.unitPrice !== null
            ? formatPrice(entry.unitPrice * entry.quantity, locale)
            : formatPrice(null, locale);
        return `${entry.quantity}x ${name}${opts ? ` (${opts})` : ''} — ${line}`;
      })
      .join('\n');
    const header =
      orderMode === 'dine-in' && tableNumber.trim()
        ? `${isAr ? 'طاولة' : 'Table'} ${tableNumber.trim()}\n`
        : '';
    const footer = `\n${isAr ? 'الإجمالي' : 'Total'}: ${formattedTotalLabel}`;
    try {
      await navigator.clipboard.writeText(`${header}${plain}${footer}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleClose = () => {
    setShowBaristaPass(false);
    onClose();
  };

  return (
    <AdaptiveSheet
      open={open}
      onClose={handleClose}
      desktopMode="drawer"
      closeLabel={isAr ? 'إغلاق السلة' : 'Close bag'}
      title={
        <span className="inline-flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-accent-strong" aria-hidden="true" />
          {showBaristaPass
            ? isAr
              ? 'ملخص للباريستا'
              : 'Show to Barista'
            : isAr
              ? 'سلة الطلب'
              : 'Your Bag'}
          {totalCount > 0 && !showBaristaPass && (
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold tabular-nums text-secondary-foreground">
              {totalCount}
            </span>
          )}
        </span>
      }
      bodyClassName="px-5 py-4"
      footer={
        items.length > 0 ? (
          showBaristaPass ? (
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-secondary/75 px-4 text-sm font-semibold text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
              >
                {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                {copied ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ الطلب' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={() => setShowBaristaPass(false)}
                className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-92 focus-visible:outline-2 focus-visible:outline-ring"
              >
                {isAr ? 'العودة للتعديل' : 'Back to edit'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-baseline justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {isAr ? 'الإجمالي' : 'Estimated Total'}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {hasUnpriced
                      ? isAr
                        ? 'يشمل أصنافاً يُؤكد سعرها في الفرع'
                        : 'Includes items priced at counter'
                      : isAr
                        ? 'شامل ضريبة القيمة المضافة ١٥٪'
                        : 'Includes 15% VAT'}
                  </p>
                </div>
                <p className="text-xl font-bold text-foreground tabular-nums">{formattedTotalLabel}</p>
              </div>

              <div className="space-y-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.99]"
                >
                  <MessageCircle className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                  {isAr ? 'إرسال الطلب عبر واتساب' : 'Send order via WhatsApp'}
                </a>

                <button
                  type="button"
                  onClick={() => setShowBaristaPass(true)}
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <ReceiptText className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {isAr ? 'عرض البطاقة للباريستا في الكاشير' : 'Show order card to barista'}
                </button>
              </div>
            </div>
          )
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <ShoppingBag className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="mt-4 text-base font-semibold text-foreground">
            {isAr ? 'سلتك فارغة حالياً' : 'Your bag is empty'}
          </p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            {isAr
              ? 'اختر قهوتك أو حلاك المفضل من القائمة لإضافته وتجهيز طلبك بسرعة.'
              : 'Pick your favorite coffee or dessert from the menu to start building your order.'}
          </p>
        </div>
      ) : showBaristaPass ? (
        /* Large, easy-to-read ticket styled like Brewd's branded parchment receipt */
        <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-primary/35 bg-background">
          <span aria-hidden="true" className="bg-leopard-strip block h-1.5 w-full" />
          <div className="p-5">
          <div className="flex items-center justify-between border-b border-border pb-3.5">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                {orderMode === 'dine-in'
                  ? isAr
                    ? 'طلب داخل المكان'
                    : 'Dine-in Order'
                  : isAr
                    ? 'طلب استلام سفري'
                    : 'Takeaway Order'}
              </p>
              <div className="mt-1 flex items-center gap-1.5 text-primary">
                <BrewdMonogram className="h-6 w-auto" />
                <BrewdWordmark className="h-5 w-auto" />
              </div>
            </div>
            {orderMode === 'dine-in' && tableNumber.trim() && (
              <span className="rounded-xl bg-espresso px-3.5 py-1.5 text-sm font-bold text-espresso-foreground tabular-nums">
                {isAr ? `طاولة ${tableNumber.trim()}` : `Table ${tableNumber.trim()}`}
              </span>
            )}
          </div>

          <ul className="divide-y divide-border/70 py-2">
            {items.map((entry) => (
              <li key={entry.cartKey} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-base font-bold text-foreground">
                    <span className="me-1.5 text-accent-strong tabular-nums">{entry.quantity}×</span>
                    {entry.item.name.ar}
                  </p>
                  <p className="text-xs text-muted-foreground">{entry.item.name.en}</p>
                  {entry.selectedOptions.length > 0 && (
                    <p className="mt-1 text-xs font-medium text-foreground/80">
                      {entry.selectedOptions.map((o) => (isAr ? o.choiceLabel.ar : o.choiceLabel.en)).join(' · ')}
                    </p>
                  )}
                  {entry.note && (
                    <p className="mt-1 rounded-md bg-muted px-2 py-1 text-xs text-foreground">
                      {entry.note}
                    </p>
                  )}
                </div>
                <span className="shrink-0 text-sm font-bold tabular-nums">
                  {entry.unitPrice !== null
                    ? formatPrice(entry.unitPrice * entry.quantity, locale)
                    : formatPrice(null, locale)}
                </span>
              </li>
            ))}
          </ul>

          {orderNote.trim() && (
            <div className="mt-2 rounded-xl bg-muted/80 p-3 text-xs text-foreground">
              <strong>{isAr ? 'ملاحظة: ' : 'Note: '}</strong>
              {orderNote.trim()}
            </div>
          )}

          <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-base font-bold">
            <span>{isAr ? 'الإجمالي' : 'Total'}</span>
            <span className="tabular-nums">{formattedTotalLabel}</span>
          </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Dine-in / Pickup segmented switch */}
          <div
            role="tablist"
            aria-label={isAr ? 'نوع الطلب' : 'Order type'}
            className="grid grid-cols-2 rounded-xl bg-muted p-1"
          >
            <AnimatedTabs
              value={orderMode}
              onValueChange={(val) => setOrderMode(val as OrderMode)}
              indicatorClassName="rounded-lg bg-card shadow-sm"
            >
              <button
                type="button"
                role="tab"
                data-id="dine-in"
                className="min-h-10 cursor-pointer text-sm font-medium text-muted-foreground transition-colors data-[checked=true]:font-semibold data-[checked=true]:text-foreground"
              >
                {isAr ? 'داخل المكان' : 'Dine-in'}
              </button>
              <button
                type="button"
                role="tab"
                data-id="pickup"
                className="min-h-10 cursor-pointer text-sm font-medium text-muted-foreground transition-colors data-[checked=true]:font-semibold data-[checked=true]:text-foreground"
              >
                {isAr ? 'سفري / استلام' : 'Takeaway'}
              </button>
            </AnimatedTabs>
          </div>

          {orderMode === 'dine-in' && (
            <div>
              <label htmlFor={tableId} className="mb-1.5 block text-xs font-semibold text-foreground">
                {isAr ? 'رقم الطاولة (اختياري)' : 'Table number (optional)'}
              </label>
              <input
                id={tableId}
                type="text"
                inputMode="numeric"
                maxLength={5}
                value={tableNumber}
                onChange={(e) => onTableNumberChange(e.target.value)}
                placeholder={isAr ? 'مثال: 4' : 'e.g. 4'}
                className="h-11 w-full rounded-xl border border-border bg-input px-3.5 text-sm text-foreground tabular-nums placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
              />
            </div>
          )}

          {/* Items list */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground">
                {isAr ? `الأصناف (${totalCount})` : `Items (${totalCount})`}
              </span>
              <button
                type="button"
                onClick={onClearCart}
                className="cursor-pointer text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-destructive hover:underline focus-visible:outline-2 focus-visible:outline-ring"
              >
                {isAr ? 'إفراغ السلة' : 'Clear bag'}
              </button>
            </div>

            <ul className="divide-y divide-border/70 rounded-2xl border border-border/80 bg-background/50">
              {items.map((entry) => {
                const name = isAr ? entry.item.name.ar : entry.item.name.en;
                return (
                  <li key={entry.cartKey} className="flex gap-3 p-3.5">
                    {entry.item.image ? (
                      <img
                        src={entry.item.image}
                        alt={name}
                        className="h-16 w-16 shrink-0 rounded-xl bg-muted object-cover"
                      />
                    ) : (
                      <div className="bg-parchment-brewd flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-primary/25 text-[#71282f]">
                        <BrewdMonogram className="h-7 w-auto" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold leading-snug text-foreground">{name}</h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(entry.cartKey)}
                          aria-label={isAr ? `حذف ${name}` : `Remove ${name}`}
                          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      {entry.selectedOptions.length > 0 && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {entry.selectedOptions
                            .map((o) => (isAr ? o.choiceLabel.ar : o.choiceLabel.en))
                            .join(' · ')}
                        </p>
                      )}
                      {entry.note && (
                        <p className="mt-1 text-xs italic text-muted-foreground">“{entry.note}”</p>
                      )}

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-foreground tabular-nums">
                          {entry.unitPrice !== null
                            ? formatPrice(entry.unitPrice * entry.quantity, locale)
                            : formatPrice(null, locale)}
                        </span>
                        <div className="inline-flex items-center gap-1 rounded-full border border-border bg-card p-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(entry.cartKey, -1)}
                            aria-label={isAr ? `تقليل ${name}` : `Decrease ${name}`}
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-5 text-center text-xs font-bold tabular-nums">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(entry.cartKey, 1)}
                            aria-label={isAr ? `زيادة ${name}` : `Increase ${name}`}
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* General note */}
          <div>
            <label htmlFor={noteId} className="mb-1.5 block text-xs font-semibold text-foreground">
              {isAr ? 'ملاحظات عامة على الطلب' : 'Order note'}
            </label>
            <textarea
              id={noteId}
              rows={2}
              maxLength={160}
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
              placeholder={
                isAr ? 'مثال: أكواب إضافية أو مناديل...' : 'e.g. Extra cups or napkins...'
              }
              className="w-full resize-none rounded-xl border border-border bg-input px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
            />
          </div>
        </div>
      )}
    </AdaptiveSheet>
  );
}
