import type { CartItem, Locale, OrderMode } from '@/types/menu';

export function formatPrice(amount: number | null, locale: Locale): string {
  if (amount === null) {
    return locale === 'ar' ? 'يُحدد بالفرع' : 'In-store';
  }
  const formatted = Number.isInteger(amount) ? amount.toString() : amount.toFixed(2);
  return locale === 'ar' ? `${formatted} ر.س` : `${formatted} SAR`;
}

export function formatCalories(calories: number, locale: Locale): string {
  return locale === 'ar' ? `${calories} سعرة` : `${calories} kcal`;
}

export function buildWhatsAppOrderUrl(params: {
  phoneIntl: string;
  items: CartItem[];
  knownTotal: number;
  hasUnpriced: boolean;
  orderMode: OrderMode;
  tableNumber: string;
  orderNote: string;
  locale: Locale;
}): string {
  const { phoneIntl, items, knownTotal, hasUnpriced, orderMode, tableNumber, orderNote, locale } = params;

  const lines: string[] = [];
  if (locale === 'ar') {
    lines.push('مرحباً قهوة بروود (Brewd)، أود تأكيد طلبي:');
    lines.push(
      orderMode === 'dine-in'
        ? `نوع الطلب: داخل المكان${tableNumber ? ` — طاولة ${tableNumber}` : ''}`
        : 'نوع الطلب: استلام من الفرع (سفري)'
    );
    lines.push('────────────────');
    for (const entry of items) {
      const linePrice =
        entry.unitPrice !== null
          ? `${Number.isInteger(entry.unitPrice * entry.quantity) ? entry.unitPrice * entry.quantity : (entry.unitPrice * entry.quantity).toFixed(2)} ر.س`
          : 'يُحدد السعر بالفرع';
      lines.push(`• ${entry.quantity}× ${entry.item.name.ar} — ${linePrice}`);
      if (entry.selectedOptions.length > 0) {
        const opts = entry.selectedOptions.map((o) => o.choiceLabel.ar).join('، ');
        lines.push(`  الاختيارات: ${opts}`);
      }
      if (entry.note.trim()) {
        lines.push(`  ملاحظة: ${entry.note.trim()}`);
      }
    }
    lines.push('────────────────');
    if (hasUnpriced) {
      lines.push(
        knownTotal > 0
          ? `المجموع المسعّر: ${Number.isInteger(knownTotal) ? knownTotal : knownTotal.toFixed(2)} ر.س (+ أصناف تُسعّر بالفرع)`
          : 'الإجمالي: يُؤكد عند الباريستا'
      );
    } else {
      lines.push(
        `الإجمالي: ${Number.isInteger(knownTotal) ? knownTotal : knownTotal.toFixed(2)} ر.س (شامل الضريبة)`
      );
    }
    if (orderNote.trim()) {
      lines.push(`ملاحظات عامة: ${orderNote.trim()}`);
    }
    lines.push('شكراً لكم.');
  } else {
    lines.push('Hello Brewd Coffee, I would like to place an order:');
    lines.push(
      orderMode === 'dine-in'
        ? `Order type: Dine-in${tableNumber ? ` — Table ${tableNumber}` : ''}`
        : 'Order type: Pickup (Takeaway)'
    );
    lines.push('────────────────');
    for (const entry of items) {
      const linePrice =
        entry.unitPrice !== null
          ? `${Number.isInteger(entry.unitPrice * entry.quantity) ? entry.unitPrice * entry.quantity : (entry.unitPrice * entry.quantity).toFixed(2)} SAR`
          : 'Confirmed in-store';
      lines.push(`• ${entry.quantity}× ${entry.item.name.en} — ${linePrice}`);
      if (entry.selectedOptions.length > 0) {
        const opts = entry.selectedOptions.map((o) => o.choiceLabel.en).join(', ');
        lines.push(`  Options: ${opts}`);
      }
      if (entry.note.trim()) {
        lines.push(`  Note: ${entry.note.trim()}`);
      }
    }
    lines.push('────────────────');
    if (hasUnpriced) {
      lines.push(
        knownTotal > 0
          ? `Priced subtotal: ${Number.isInteger(knownTotal) ? knownTotal : knownTotal.toFixed(2)} SAR (+ in-store items)`
          : 'Total: Confirmed at counter'
      );
    } else {
      lines.push(
        `Total: ${Number.isInteger(knownTotal) ? knownTotal : knownTotal.toFixed(2)} SAR (VAT incl.)`
      );
    }
    if (orderNote.trim()) {
      lines.push(`Order note: ${orderNote.trim()}`);
    }
    lines.push('Thank you.');
  }

  return `https://wa.me/${phoneIntl}?text=${encodeURIComponent(lines.join('\n'))}`;
}
