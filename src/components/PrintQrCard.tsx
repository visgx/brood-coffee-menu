import { QRCodeSVG } from 'qrcode.react';
import { BrewdMonogram, BrewdWordmark } from '@/components/brand/BrewdLogos';

interface PrintQrCardProps {
  url: string;
  table: string;
  phone: string;
  address: string;
}

/**
 * Hidden on screen; appears exclusively when clicking "Print Table Stand"
 * to produce a high-contrast, print-ready Brewd tent card.
 */
export function PrintQrCard({ url, table, phone, address }: PrintQrCardProps) {
  return (
    <div className="print-only-qr hidden" dir="rtl">
      <div className="relative flex w-[138mm] flex-col items-center overflow-hidden rounded-[24px] border-2 border-[#71282f] bg-[#f4eee3] px-10 pt-12 pb-10 text-center text-[#2a1516]">
        <span className="bg-leopard-strip absolute inset-x-0 top-0 h-2.5" aria-hidden="true" />

        <div className="flex items-center gap-3 text-[#71282f]">
          <BrewdMonogram className="h-14 w-auto" />
          <div className="flex flex-col items-start" dir="ltr">
            <BrewdWordmark className="h-11 w-auto" />
            <span className="mt-1 ps-1 text-xs font-semibold tracking-[0.46em] text-[#5a3f3b]">Brewd</span>
          </div>
        </div>

        <p className="mt-3 text-xs font-medium tracking-wider text-[#6e382b]">
          قهوة مختصة · SPECIALTY COFFEE
        </p>

        {table && (
          <div className="mt-4 rounded-full border border-[#71282f] bg-[#71282f] px-6 py-1.5 text-sm font-bold text-[#faf6ef]">
            طاولة رقم {table} · TABLE {table}
          </div>
        )}

        <div className="my-7 rounded-2xl border border-[#cfc1ac] bg-white p-5 shadow-sm">
          <QRCodeSVG
            value={url}
            size={250}
            level="H"
            marginSize={2}
            bgColor="#ffffff"
            fgColor="#4c090b"
            imageSettings={{
              src: '/favicon.svg',
              height: 48,
              width: 48,
              excavate: true,
            }}
          />
        </div>

        <p className="font-display text-lg font-bold text-[#71282f]">امسح الباركود لتصفح القائمة</p>
        <p className="mt-0.5 text-xs font-medium tracking-[0.22em] text-[#5a3f3b] uppercase">
          SCAN FOR DIGITAL MENU
        </p>

        <img
          src="/brand/arabian-leopard-burgundy.png"
          alt=""
          className="mt-4 h-10 w-auto opacity-80"
        />

        <div className="mt-4 w-full border-t border-[#71282f]/25 pt-3.5 text-xs text-[#5a3f3b]">
          <p>{address}</p>
          <p className="mt-1 font-medium tabular-nums" dir="ltr">
            {phone}
          </p>
        </div>
      </div>
    </div>
  );
}
