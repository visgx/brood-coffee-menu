import { Check, Copy, Download, Printer, QrCode, Share2 } from 'lucide-react';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { BrewdMonogram, BrewdWordmark } from '@/components/brand/BrewdLogos';
import { AdaptiveSheet } from '@/components/ui/adaptive-sheet';
import type { Locale } from '@/types/menu';

interface QrShareSheetProps {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  initialTable?: string;
  onPrintTableChange?: (url: string, table: string) => void;
}

const QUICK_TABLES = ['', '1', '2', '3', '4', '5', '6', '8', '10'];

export function QrShareSheet({
  open,
  onClose,
  locale,
  initialTable = '',
  onPrintTableChange,
}: QrShareSheetProps) {
  const isAr = locale === 'ar';
  const urlInputId = useId();
  const tableInputId = useId();
  const svgWrapRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);

  const defaultBaseUrl = useMemo(() => {
    if (typeof window === 'undefined') return 'https://brewd.sa/menu';
    return `${window.location.origin}${window.location.pathname}`.replace(/\/+$/, '') || window.location.origin;
  }, []);

  const [baseUrl, setBaseUrl] = useState(defaultBaseUrl);
  const [table, setTable] = useState(initialTable);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setTable(initialTable);
      setCopied(false);
    }
  }, [open, initialTable]);

  const qrValue = useMemo(() => {
    const cleanBase = baseUrl.trim() || defaultBaseUrl;
    const cleanTable = table.trim();
    if (!cleanTable) return cleanBase;
    try {
      const parsed = new URL(cleanBase);
      parsed.searchParams.set('table', cleanTable);
      return parsed.toString();
    } catch {
      const sep = cleanBase.includes('?') ? '&' : '?';
      return `${cleanBase}${sep}table=${encodeURIComponent(cleanTable)}`;
    }
  }, [baseUrl, table, defaultBaseUrl]);

  useEffect(() => {
    onPrintTableChange?.(qrValue, table.trim());
  }, [qrValue, table, onPrintTableChange]);

  const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)/i.test(qrValue);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(qrValue);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  const handleDownloadPng = () => {
    const canvas = canvasWrapRef.current?.querySelector('canvas');
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = table.trim() ? `brewd-menu-table-${table.trim()}.png` : 'brewd-coffee-menu-qr.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleDownloadSvg = () => {
    const svg = svgWrapRef.current?.querySelector('svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = table.trim() ? `brewd-menu-table-${table.trim()}.svg` : 'brewd-coffee-menu-qr.svg';
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleNativeShare = async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({
        title: isAr ? 'منيو قهوة بروود | Brewd' : 'Brewd Coffee Menu',
        text: isAr ? 'تصفح القائمة الرقمية لقهوة بروود — الفيحاء، الرياض' : 'Browse the digital menu for Brewd Coffee — Al Fayha, Riyadh',
        url: qrValue,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  const handlePrint = () => {
    onPrintTableChange?.(qrValue, table.trim());
    window.setTimeout(() => window.print(), 80);
  };

  return (
    <AdaptiveSheet
      open={open}
      onClose={onClose}
      size="md"
      closeLabel={isAr ? 'إغلاق نافذة الباركود' : 'Close QR dialog'}
      title={
        <span className="inline-flex items-center gap-2">
          <QrCode className="h-5 w-5 text-accent-strong" aria-hidden="true" />
          {isAr ? 'باركود القائمة الرقمية' : 'Menu QR Code Studio'}
        </span>
      }
      description={
        isAr
          ? 'جاهز للمسح الفوري، التحميل، أو الطباعة على طاولات الكافيه'
          : 'Ready to scan, download, or print as table stands'
      }
      bodyClassName="px-5 py-5"
      footer={
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            {isAr ? 'تحميل PNG' : 'Download PNG'}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-secondary/70 px-4 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
          >
            <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
            {isAr ? 'طباعة ستاند طاولة' : 'Print Table Stand'}
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Printable preview card */}
        <div className="relative flex flex-col items-center overflow-hidden rounded-2xl border border-primary/30 bg-espresso px-6 pt-7 pb-6 text-center text-espresso-foreground">
          <span aria-hidden="true" className="bg-leopard-strip absolute inset-x-0 top-0 h-1.5" />
          <div className="flex items-center gap-2 text-[#f8f3eb]">
            <BrewdMonogram className="h-8 w-auto text-accent" />
            <BrewdWordmark className="h-7 w-auto" />
          </div>
          <span className="mt-1 text-[11px] tracking-[0.38em] text-[#e8d9c4]/85" dir="ltr">
            Brewd
          </span>
          {table.trim() && (
            <span className="mt-2.5 inline-flex items-center rounded-full border border-accent/45 bg-accent/15 px-3 py-0.5 text-xs font-semibold text-accent">
              {isAr ? `طاولة رقم ${table.trim()}` : `Table ${table.trim()}`}
            </span>
          )}

          <div
            ref={svgWrapRef}
            className="mt-4 rounded-2xl bg-white p-3.5 shadow-lg ring-1 ring-white/20"
            aria-label={isAr ? 'رمز الاستجابة السريعة لقائمة قهوة بروود' : 'QR code for Brewd Coffee menu'}
          >
            <QRCodeSVG
              value={qrValue}
              size={196}
              level="H"
              marginSize={2}
              bgColor="#ffffff"
              fgColor="#4c090b"
              imageSettings={{
                src: '/favicon.svg',
                height: 38,
                width: 38,
                excavate: true,
              }}
            />
          </div>

          <p className="mt-3.5 text-xs text-espresso-foreground/85">
            {isAr ? 'وجّه كاميرا الجوال للمسح وتصفح القائمة' : 'Point your phone camera to open the menu'}
          </p>

          {/* High-res hidden canvas for crisp 900x900 PNG export */}
          <div ref={canvasWrapRef} className="sr-only" aria-hidden="true">
            <QRCodeCanvas
              value={qrValue}
              size={900}
              level="H"
              marginSize={4}
              bgColor="#ffffff"
              fgColor="#4c090b"
              imageSettings={{
                src: '/brand/brewd-b-burgundy.png',
                height: 150,
                width: 124,
                excavate: true,
              }}
            />
          </div>
        </div>

        {/* Table selector */}
        <div>
          <label htmlFor={tableInputId} className="mb-2 block text-sm font-semibold text-foreground">
            {isAr ? 'تخصيص رقم طاولة (اختياري)' : 'Assign Table Number (Optional)'}
          </label>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TABLES.map((t) => {
              const active = table.trim() === t;
              return (
                <button
                  key={t || 'general'}
                  type="button"
                  onClick={() => setTable(t)}
                  aria-pressed={active}
                  className={`min-h-9 min-w-10 cursor-pointer rounded-lg border px-3 text-xs font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring ${
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-muted/60 text-foreground hover:bg-muted'
                  }`}
                >
                  {t === '' ? (isAr ? 'عام' : 'General') : t}
                </button>
              );
            })}
            <input
              id={tableInputId}
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={table}
              onChange={(e) => setTable(e.target.value)}
              placeholder={isAr ? 'رقم آخر' : 'Custom'}
              className="h-9 w-22 rounded-lg border border-border bg-input px-2.5 text-center text-sm text-foreground tabular-nums placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
            />
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {isAr
              ? 'عند مسح الزبون لباركود طاولة محددة، يظهر رقمها تلقائياً داخل القائمة والطلب.'
              : 'When guests scan a table QR, the table number auto-fills across the menu and order.'}
          </p>
        </div>

        {/* Base URL override for deployment */}
        <div>
          <label htmlFor={urlInputId} className="mb-1.5 block text-sm font-semibold text-foreground">
            {isAr ? 'رابط المنيو (عند النشر)' : 'Menu URL (Live Domain)'}
          </label>
          <input
            id={urlInputId}
            type="url"
            dir="ltr"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            className="h-11 w-full rounded-xl border border-border bg-input px-3 text-left text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          />
          {isLocalhost && (
            <p className="mt-1.5 text-xs text-accent-strong">
              {isAr
                ? 'ملاحظة: الرابط الحالي محلي للمعاينة. بعد رفع الموقع (مثل Vercel أو Netlify)، سيتحدث الباركود تلقائياً للرابط العام.'
                : 'Note: Currently pointing to a local preview URL. Once hosted (e.g. Vercel/Netlify), the QR updates automatically.'}
            </p>
          )}
        </div>

        {/* Secondary actions */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                {isAr ? 'تم نسخ الرابط' : 'Link copied'}
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                {isAr ? 'نسخ الرابط' : 'Copy link'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            {isAr ? 'تحميل SVG' : 'Download SVG'}
          </button>

          {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              {isAr ? 'مشاركة' : 'Share'}
            </button>
          )}
        </div>
      </div>
    </AdaptiveSheet>
  );
}
