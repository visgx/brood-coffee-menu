import { motion } from 'framer-motion';
import {
  CakeSlice,
  Coffee,
  Cookie,
  ExternalLink,
  Flame,
  Info,
  Leaf,
  MapPin,
  Moon,
  Navigation,
  Package,
  Phone,
  QrCode,
  Search,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Star,
  Sun,
  X,
} from 'lucide-react';
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { BrewdBadge, BrewdMonogram, BrewdWordmark, BrewdWordmarkLockup } from '@/components/brand/BrewdLogos';
import { CafeInfoSheet } from '@/components/CafeInfoSheet';
import { CartSheet } from '@/components/CartSheet';
import { FloatingCartBar } from '@/components/FloatingCartBar';
import { ItemDetailSheet } from '@/components/ItemDetailSheet';
import { FeaturedMenuCard, MenuItemCard } from '@/components/MenuItemCard';
import { PrintQrCard } from '@/components/PrintQrCard';
import { QrShareSheet } from '@/components/QrShareSheet';
import { ReviewsSection } from '@/components/ReviewsSection';
import { AnimatedTabs } from '@/components/ui/animated-tabs';
import { CAFE_INFO } from '@/data/cafe';
import { MENU_CATEGORIES, MENU_ITEMS } from '@/data/menu';
import { useCafeStatus } from '@/hooks/use-cafe-status';
import type { CartItem, CategoryId, Locale, MenuCategory, MenuItem, SelectedOption } from '@/types/menu';

type QuickFilter = 'all' | 'bestseller' | 'iced' | 'hot' | 'caffeine-free';

const CART_STORAGE_KEY = 'brewd-coffee-cart-v3';

function getInitialTable(): string {
  if (typeof window === 'undefined') return '';
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get('table') ?? params.get('t') ?? '').trim().slice(0, 5);
  } catch {
    return '';
  }
}

function getInitialCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function buildDefaultOptions(item: MenuItem): { options: SelectedOption[]; unitPrice: number | null } {
  const options: SelectedOption[] = [];
  let delta = 0;
  for (const group of item.optionGroups ?? []) {
    if (group.type === 'single' && group.defaultChoiceId) {
      const choice = group.choices.find((c) => c.id === group.defaultChoiceId) ?? group.choices[0];
      if (choice) {
        options.push({
          groupId: group.id,
          groupLabel: group.label,
          choiceId: choice.id,
          choiceLabel: choice.label,
          priceDelta: choice.priceDelta,
        });
        delta += choice.priceDelta;
      }
    }
  }
  return { options, unitPrice: item.price !== null ? item.price + delta : null };
}

function makeCartKey(itemId: string, options: SelectedOption[], note: string): string {
  const optKey = options
    .map((o) => `${o.groupId}:${o.choiceId}`)
    .sort()
    .join('|');
  return `${itemId}__${optKey}__${note.trim().toLowerCase()}`;
}

function CategoryIcon({ icon, className }: { icon: MenuCategory['icon']; className?: string }) {
  switch (icon) {
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'snowflake':
      return <Snowflake className={className} aria-hidden="true" />;
    case 'coffee':
      return <Coffee className={className} aria-hidden="true" />;
    case 'cake':
      return <CakeSlice className={className} aria-hidden="true" />;
    case 'cookie':
      return <Cookie className={className} aria-hidden="true" />;
    case 'package':
      return <Package className={className} aria-hidden="true" />;
  }
}

export function App() {
  const [locale, setLocale] = useState<Locale>('ar');
  const [isDark, setIsDark] = useState(false);
  const [tableNumber, setTableNumber] = useState<string>(getInitialTable);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('picks');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [cart, setCart] = useState<CartItem[]>(getInitialCart);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [printQrData, setPrintQrData] = useState<{ url: string; table: string }>(() => ({
    url: typeof window !== 'undefined' ? window.location.href : 'https://brewd.sa/menu',
    table: getInitialTable(),
  }));

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const tabListRef = useRef<HTMLDivElement | null>(null);
  const tabButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const isManualScrollingRef = useRef(false);
  const manualScrollTimerRef = useRef<number | null>(null);

  const isAr = locale === 'ar';
  const cafeStatus = useCafeStatus(locale);
  const deferredSearch = useDeferredValue(searchQuery.trim().toLowerCase());
  const isFiltering = deferredSearch.length > 0 || quickFilter !== 'all';

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    document.title =
      locale === 'ar'
        ? 'قهوة بروود | القائمة الرقمية — Brewd'
        : 'Brewd | Digital Menu — قهوة بروود';
  }, [locale]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage restrictions
    }
  }, [cart]);

  // Scroll-spy for sticky category pills
  useEffect(() => {
    if (isFiltering) return;

    const elements = MENU_CATEGORIES.map((cat) => sectionRefs.current[cat.id]).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const handleScrollBounds = () => {
      if (isManualScrollingRef.current) return;
      if (window.scrollY < 320) {
        setActiveCategory('picks');
      } else if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48) {
        setActiveCategory('boxes');
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (isManualScrollingRef.current || window.scrollY < 320) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          const nextId = visible[0].target.id.replace('cat-', '') as CategoryId;
          setActiveCategory(nextId);
        }
      },
      {
        rootMargin: '-150px 0px -58% 0px',
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    window.addEventListener('scroll', handleScrollBounds, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScrollBounds);
    };
  }, [isFiltering]);

  // Keep active category pill visibly inside horizontal rail without vertical jump
  useEffect(() => {
    const container = tabListRef.current;
    const btn = tabButtonRefs.current[activeCategory];
    if (!container || !btn) return;
    const cRect = container.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    const pad = 16;
    if (bRect.left < cRect.left + pad) {
      container.scrollBy({ left: bRect.left - cRect.left - pad, behavior: 'smooth' });
    } else if (bRect.right > cRect.right - pad) {
      container.scrollBy({ left: bRect.right - cRect.right + pad, behavior: 'smooth' });
    }
  }, [activeCategory, locale]);

  const handleSelectCategory = useCallback(
    (categoryId: string) => {
      const id = categoryId as CategoryId;
      setActiveCategory(id);
      if (searchQuery || quickFilter !== 'all') {
        setSearchQuery('');
        setQuickFilter('all');
        window.requestAnimationFrame(() => {
          sectionRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return;
      }

      isManualScrollingRef.current = true;
      sectionRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (manualScrollTimerRef.current) window.clearTimeout(manualScrollTimerRef.current);
      manualScrollTimerRef.current = window.setTimeout(() => {
        isManualScrollingRef.current = false;
      }, 750);
    },
    [searchQuery, quickFilter]
  );

  const announce = useCallback((msg: string) => {
    setAnnouncement('');
    window.requestAnimationFrame(() => setAnnouncement(msg));
  }, []);

  const handleAddToCart = useCallback(
    (item: MenuItem, quantity: number, selectedOptions: SelectedOption[], note: string) => {
      const unitPrice =
        item.price !== null ? item.price + selectedOptions.reduce((sum, o) => sum + o.priceDelta, 0) : null;
      const cartKey = makeCartKey(item.id, selectedOptions, note);

      setCart((prev) => {
        const existing = prev.find((c) => c.cartKey === cartKey);
        if (existing) {
          return prev.map((c) => (c.cartKey === cartKey ? { ...c, quantity: c.quantity + quantity } : c));
        }
        return [...prev, { cartKey, item, quantity, selectedOptions, note, unitPrice }];
      });

      const name = isAr ? item.name.ar : item.name.en;
      announce(isAr ? `تمت إضافة ${name} إلى السلة` : `Added ${name} to bag`);
    },
    [announce, isAr]
  );

  const handleQuickAdd = useCallback(
    (item: MenuItem) => {
      const { options } = buildDefaultOptions(item);
      handleAddToCart(item, 1, options, '');
    },
    [handleAddToCart]
  );

  const handleQuickDecrement = useCallback((item: MenuItem) => {
    setCart((prev) => {
      const idx = [...prev].reverse().findIndex((c) => c.item.id === item.id);
      if (idx === -1) return prev;
      const realIndex = prev.length - 1 - idx;
      const target = prev[realIndex];
      if (target.quantity <= 1) {
        return prev.filter((_, i) => i !== realIndex);
      }
      return prev.map((c, i) => (i === realIndex ? { ...c, quantity: c.quantity - 1 } : c));
    });
  }, []);

  const handleUpdateCartQuantity = useCallback((cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.cartKey === cartKey ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const handleRemoveCartItem = useCallback((cartKey: string) => {
    setCart((prev) => prev.filter((c) => c.cartKey !== cartKey));
  }, []);

  const handleClearCart = useCallback(() => setCart([]), []);

  const handlePrintTableChange = useCallback((url: string, table: string) => {
    setPrintQrData({ url, table });
  }, []);

  const itemQuantityMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of cart) {
      map.set(entry.item.id, (map.get(entry.item.id) ?? 0) + entry.quantity);
    }
    return map;
  }, [cart]);

  const cartCount = useMemo(() => cart.reduce((sum, c) => sum + c.quantity, 0), [cart]);
  const cartTotal = useMemo(
    () => cart.reduce((sum, c) => sum + (c.unitPrice !== null ? c.unitPrice * c.quantity : 0), 0),
    [cart]
  );
  const cartHasUnpriced = useMemo(() => cart.some((c) => c.unitPrice === null), [cart]);

  const featuredItems = useMemo(() => MENU_ITEMS.filter((item) => item.featured), []);

  const filteredItems = useMemo(() => {
    if (!isFiltering) return MENU_ITEMS;
    return MENU_ITEMS.filter((item) => {
      if (quickFilter !== 'all' && !item.tags.includes(quickFilter)) return false;
      if (!deferredSearch) return true;
      const haystack = [
        item.name.ar,
        item.name.en,
        item.description.ar,
        item.description.en,
        item.tastingNotes?.ar ?? '',
        item.tastingNotes?.en ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(deferredSearch);
    });
  }, [deferredSearch, quickFilter, isFiltering]);

  const filterChips: Array<{ id: QuickFilter; label: string; icon?: typeof Snowflake }> = [
    { id: 'all', label: isAr ? 'الكل' : 'All' },
    { id: 'bestseller', label: isAr ? 'الأكثر طلباً' : 'Popular', icon: Sparkles },
    { id: 'iced', label: isAr ? 'بارد' : 'Iced', icon: Snowflake },
    { id: 'hot', label: isAr ? 'ساخن' : 'Hot', icon: Flame },
    { id: 'caffeine-free', label: isAr ? 'بدون كافيين' : 'Caffeine-free', icon: Leaf },
  ];

  return (
    <>
      <div className="print-hidden relative min-h-dvh bg-background text-foreground">
        {/* Giant faint ribbon "B" watermark echoing Brewd's official printed menu */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-y-0 end-0 -z-0 flex items-center overflow-hidden opacity-[0.045] dark:opacity-[0.05]"
        >
          <BrewdMonogram className="h-[72vh] w-auto translate-x-1/4 text-primary" />
        </div>

        {/* Skip link */}
        <a
          href="#menu-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-50 focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-lg"
        >
          {isAr ? 'تخطي إلى القائمة' : 'Skip to menu'}
        </a>

        {/* Live region for screen readers */}
        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>

        {/* Editorial Full-Bleed Brewd Hero */}
        <header className="relative z-10 mx-auto max-w-5xl md:px-6 md:pt-5">
          <div className="relative flex min-h-[470px] flex-col justify-between overflow-hidden bg-espresso text-espresso-foreground sm:min-h-[430px] md:min-h-[400px] md:rounded-[28px] md:shadow-float">
            {/* Full-bleed studio hero photograph (RTL & LTR oriented so logos stay un-mirrored and archway sits clear) */}
            <img
              src={isAr ? '/images/menu/branded-hero.jpg' : '/images/menu/branded-hero-ltr.jpg'}
              alt={
                isAr
                  ? 'أكواب قهوة بروود على طاولة الترافرتين داخل المقهى'
                  : 'Brewd specialty coffee cups on the sunlit travertine bar'
              }
              fetchPriority="high"
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${
                isAr
                  ? 'object-[34%_42%] sm:object-[32%_56%] md:object-[24%_58%]'
                  : 'object-[66%_42%] sm:object-[68%_56%] md:object-[76%_58%]'
              }`}
            />

            {/* Measured deep oxblood-burgundy directional scrim for crisp WCAG AA contrast */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-[#21080b]/96 via-[#2a0c10]/74 via-48% to-[#1e070a]/38 ${
                isAr
                  ? 'md:bg-gradient-to-l md:from-[#21080b]/95 md:via-[#2c0d11]/72 md:via-48% md:to-[#1e070a]/10'
                  : 'md:bg-gradient-to-r md:from-[#21080b]/95 md:via-[#2c0d11]/72 md:via-48% md:to-[#1e070a]/10'
              }`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(113,40,47,0.34),transparent_58%)]"
            />

            {/* Top utility bar */}
            <div className="relative z-10 flex items-center justify-between gap-2 px-4 pt-[max(0.875rem,env(safe-area-inset-top))] sm:px-6 sm:pt-5">
              <div className="flex items-center gap-2.5">
                <BrewdBadge className="h-10 w-10 shadow-md" />
                {tableNumber ? (
                  <span className="inline-flex items-center rounded-full border border-accent/55 bg-[#1a0709]/70 px-3 py-1 text-xs font-semibold text-accent backdrop-blur-md tabular-nums">
                    {isAr ? `طاولة ${tableNumber}` : `Table ${tableNumber}`}
                  </span>
                ) : (
                  <span className="hidden rounded-full border border-white/15 bg-black/30 px-3 py-1 text-[11px] font-medium tracking-[0.22em] text-[#efe2d0]/90 uppercase backdrop-blur-md sm:inline">
                    {isAr ? 'قهوة مختصة' : 'Specialty Coffee'}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setQrOpen(true)}
                  aria-label={isAr ? 'فتح باركود القائمة' : 'Open menu QR code'}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/20 bg-black/40 px-3 text-xs font-medium text-[#f8f3eb] backdrop-blur-md transition-colors hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-95"
                >
                  <QrCode className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span className="hidden sm:inline">{isAr ? 'الباركود' : 'QR Code'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setLocale((prev) => (prev === 'ar' ? 'en' : 'ar'))}
                  aria-label={isAr ? 'Switch language to English' : 'التبديل إلى اللغة العربية'}
                  className="inline-flex h-10 min-w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/40 px-3 text-xs font-semibold text-[#f8f3eb] backdrop-blur-md transition-colors hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-95"
                >
                  {isAr ? 'EN' : 'عربي'}
                </button>

                <button
                  type="button"
                  onClick={() => setIsDark((d) => !d)}
                  aria-label={
                    isDark
                      ? isAr
                        ? 'التبديل للوضع النهاري'
                        : 'Switch to light mode'
                      : isAr
                        ? 'التبديل للوضع الليلي'
                        : 'Switch to dark mode'
                  }
                  aria-pressed={isDark}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/40 text-[#f8f3eb] backdrop-blur-md transition-colors hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-95"
                >
                  {isDark ? (
                    <Sun className="h-4 w-4 text-accent" aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Brand identity copy positioned over scrim */}
            <div className="relative z-10 max-w-xl px-5 pt-28 pb-7 sm:px-7 sm:pt-20 sm:pb-8 md:pt-12 md:pb-10">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#f5eee3]/92">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`h-2 w-2 rounded-full ${cafeStatus.isOpen ? 'bg-[#63d090]' : 'bg-red-400'}`}
                    aria-hidden="true"
                  />
                  {cafeStatus.label}
                  <span className="text-[#f5eee3]/72">· {cafeStatus.detail}</span>
                </span>
                <span className="text-[#f5eee3]/40" aria-hidden="true">
                  |
                </span>
                <span className="inline-flex items-center gap-1 text-[#f5eee3]/90">
                  <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  {isAr ? CAFE_INFO.shortAddress.ar : CAFE_INFO.shortAddress.en}
                </span>
              </div>

              {/* Official geometric wordmark */}
              <h1 className="sr-only">
                {isAr ? 'قهوة بروود — Brewd | القائمة الرقمية' : 'Brewd Coffee — قهوة بروود | Digital Menu'}
              </h1>
              <div className="mt-4">
                <BrewdWordmarkLockup
                  className="text-[#faf5ec] drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]"
                  wordmarkClassName="h-12 w-auto sm:h-14 md:h-16"
                  latinClassName="text-xs tracking-[0.52em] text-[#e8d9c4]/92"
                />
              </div>

              <div aria-hidden="true" className="mt-4 h-px w-14 bg-gradient-to-l from-accent/80 to-transparent" />

              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#f4ebde]/92">
                {isAr ? CAFE_INFO.shortQuote.ar : CAFE_INFO.shortQuote.en}
              </p>

              {/* Primary utility actions */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setInfoOpen(true)}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-black/38 px-3.5 text-xs font-semibold text-[#faf5ec] backdrop-blur-md transition-colors hover:bg-black/58 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Star className="h-3.5 w-3.5 fill-accent text-accent" aria-hidden="true" />
                  <span className="tabular-nums">{CAFE_INFO.rating}</span>
                  <span className="text-[#e8d9c4]/85 tabular-nums">({CAFE_INFO.reviewCount})</span>
                  <Info className="ms-0.5 h-3.5 w-3.5 text-[#e8d9c4]" aria-hidden="true" />
                </button>

                <a
                  href={CAFE_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#faf5ec] px-4 text-xs font-semibold text-[#331014] shadow-sm transition-opacity hover:opacity-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Navigation className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {isAr ? 'الموقع' : 'Directions'}
                </a>

                <a
                  href={CAFE_INFO.keetaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-accent/55 bg-[#2a0c10]/65 px-3.5 text-xs font-semibold text-[#f8e6ce] backdrop-blur-md transition-colors hover:bg-accent/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {isAr ? 'اطلب عبر كيتا' : 'Order Keeta'}
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Subtle visual rosette ribbon echoing Brewd's trays */}
            <div aria-hidden="true" className="bg-leopard-strip relative z-10 h-1.5 w-full" />
          </div>
        </header>

        {/* Sticky Search & Category Navigation */}
        <nav
          aria-label={isAr ? 'أقسام القائمة والبحث' : 'Menu categories and search'}
          className="sticky top-0 z-30 mt-3 border-b border-border bg-background/95 backdrop-blur-md"
        >
          <div className="mx-auto max-w-5xl space-y-2.5 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <label htmlFor="menu-search" className="sr-only">
                  {isAr ? 'ابحث في القائمة' : 'Search menu items'}
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  id="menu-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isAr
                      ? 'ابحث عن هوت شوكلت، ماتشا، ماتيلدا...'
                      : 'Search hot chocolate, matcha, Matilda...'
                  }
                  className="h-11 w-full rounded-xl border border-border bg-card ps-10 pe-10 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring sm:text-sm"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                    className="absolute top-1/2 end-1.5 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={isAr ? `فتح سلة الطلب (${cartCount})` : `Open order bag (${cartCount})`}
                className="relative hidden h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-primary/25 bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring sm:inline-flex"
              >
                <ShoppingBag className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>{isAr ? 'السلة' : 'Bag'}</span>
                {cartCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>

            {/* Category sliding pill tabs (21st.dev AnimatedTabs) */}
            <motion.div
              ref={tabListRef}
              layoutScroll
              role="tablist"
              aria-label={isAr ? 'تصنيفات المنيو' : 'Menu categories'}
              className="no-scrollbar -mx-1 flex items-center gap-1 overflow-x-auto px-1 py-0.5"
            >
              <AnimatedTabs
                key={locale}
                value={isFiltering ? null : activeCategory}
                onValueChange={handleSelectCategory}
                indicatorClassName="rounded-full bg-primary shadow-sm"
              >
                {MENU_CATEGORIES.map((category) => (
                  <button
                    key={category.id}
                    ref={(el) => {
                      tabButtonRefs.current[category.id] = el;
                    }}
                    type="button"
                    role="tab"
                    data-id={category.id}
                    className="min-h-10 shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[checked=true]:font-semibold data-[checked=true]:text-primary-foreground"
                  >
                    <CategoryIcon icon={category.icon} className="h-3.5 w-3.5 shrink-0" />
                    {isAr ? category.label.ar : category.label.en}
                  </button>
                ))}
              </AnimatedTabs>
            </motion.div>
          </div>
        </nav>

        {/* Main Content */}
        <main id="menu-content" className="relative z-10 mx-auto max-w-5xl px-4 pt-5 pb-28 sm:px-6">
          {/* Quick filter chips */}
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label={isAr ? 'تصفية سريعة' : 'Quick filters'}
          >
            {filterChips.map((chip) => {
              const Icon = chip.icon;
              const active = quickFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setQuickFilter(chip.id)}
                  className={`inline-flex min-h-8.5 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring ${
                    active
                      ? 'border-primary/50 bg-primary/12 text-primary font-semibold'
                      : 'border-border bg-card/70 text-muted-foreground hover:bg-card hover:text-foreground'
                  }`}
                >
                  {Icon && <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />}
                  {chip.label}
                </button>
              );
            })}
          </div>

          {isFiltering ? (
            <section aria-live="polite" className="mt-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-primary">
                  {isAr
                    ? `نتائج البحث (${filteredItems.length})`
                    : `Matching items (${filteredItems.length})`}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setQuickFilter('all');
                  }}
                  className="cursor-pointer text-xs font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {isAr ? 'إعادة تعيين' : 'Reset filters'}
                </button>
              </div>

              {filteredItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-14 text-center">
                  <Search className="h-8 w-8 text-muted-foreground/70" aria-hidden="true" />
                  <p className="mt-3 text-base font-semibold text-foreground">
                    {isAr ? 'لم نجد أصنافاً مطابقة' : 'No matching items found'}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {isAr
                      ? 'جرّب البحث بكلمة أخرى أو تصفح جميع أقسام القائمة.'
                      : 'Try another search term or clear your active filter.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
                  {filteredItems.map((item) => (
                    <MenuItemCard
                      key={item.id}
                      item={item}
                      locale={locale}
                      quantityInCart={itemQuantityMap.get(item.id) ?? 0}
                      onSelect={setSelectedItem}
                      onQuickAdd={handleQuickAdd}
                      onQuickDecrement={handleQuickDecrement}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <>
              {/* Featured horizontal rail */}
              <section aria-labelledby="featured-heading" className="mt-6">
                <div className="mb-3 flex items-baseline justify-between gap-2">
                  <h2 id="featured-heading" className="font-display text-lg font-bold text-primary sm:text-xl">
                    {isAr ? 'مختارات يوصي بها الزوار' : 'Most Loved at Brewd'}
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    {isAr ? 'الأكثر طلباً في بروود' : 'Top orders & picks'}
                  </span>
                </div>

                <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
                  {featuredItems.map((item) => (
                    <FeaturedMenuCard
                      key={item.id}
                      item={item}
                      locale={locale}
                      quantityInCart={itemQuantityMap.get(item.id) ?? 0}
                      onSelect={setSelectedItem}
                      onQuickAdd={handleQuickAdd}
                    />
                  ))}
                </div>
              </section>

              {/* Categorized Menu Sections */}
              <div className="mt-8 space-y-11">
                {MENU_CATEGORIES.map((category) => {
                  const categoryItems = MENU_ITEMS.filter((item) => item.categoryId === category.id).sort(
                    (a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image))
                  );
                  if (categoryItems.length === 0) return null;

                  return (
                    <section
                      key={category.id}
                      id={`cat-${category.id}`}
                      ref={(el) => {
                        sectionRefs.current[category.id] = el;
                      }}
                      aria-labelledby={`heading-${category.id}`}
                      className="scroll-mt-36"
                    >
                      <div className="brewd-menu-rule mb-5 flex items-end justify-between gap-3 pb-3">
                        <div>
                          <h2
                            id={`heading-${category.id}`}
                            className="font-display text-xl font-bold text-primary sm:text-2xl"
                          >
                            {isAr ? category.label.ar : category.label.en}
                          </h2>
                          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                            {isAr ? category.subtitle.ar : category.subtitle.en}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full border border-primary/25 bg-card px-2.5 py-0.5 text-xs font-semibold text-primary tabular-nums">
                          {categoryItems.length}
                        </span>
                      </div>

                      {/* Cold Boxes section with sleek Brewd hospitality card */}
                      {category.id === 'boxes' ? (
                        <div className="grid gap-4 md:grid-cols-[0.86fr_1.14fr] md:items-stretch">
                          <div className="relative flex min-h-60 flex-col justify-between overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-[#4c090b] via-[#341014] to-[#20090c] p-6 text-[#f8f3eb] shadow-card">
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(201,146,92,0.18),transparent_58%)]"
                            />
                            <BrewdMonogram className="pointer-events-none absolute -bottom-10 -end-6 h-48 w-auto text-[#f8f3eb]/[0.06]" />

                            <div className="relative z-10 flex items-center justify-between gap-3">
                              <BrewdWordmark className="h-7 w-auto text-[#faf5ec]" />
                              <img
                                src="/brand/arabian-leopard-cream.png"
                                alt=""
                                aria-hidden="true"
                                className="h-10 w-auto opacity-28"
                              />
                            </div>

                            <div className="relative z-10 my-5 grid grid-cols-3 gap-2">
                              {categoryItems.map((box) => (
                                <div
                                  key={box.id}
                                  className="aspect-square overflow-hidden rounded-xl border border-white/15 bg-black/20 shadow-sm"
                                >
                                  {box.image && (
                                    <img
                                      src={box.image}
                                      alt=""
                                      aria-hidden="true"
                                      loading="lazy"
                                      className="h-full w-full object-cover"
                                    />
                                  )}
                                </div>
                              ))}
                            </div>

                            <div className="relative z-10">
                              <p className="font-display text-lg font-bold text-[#faf5ec]">
                                {isAr ? CAFE_INFO.cateringMotto.ar : CAFE_INFO.cateringMotto.en}
                              </p>
                              <p className="mt-1 text-xs leading-relaxed text-[#efe3d2]/85">
                                {isAr
                                  ? 'للحجز والجمعات والمناسبات وتأكيد التوفر اليومي، تواصل معنا مباشرة عبر واتساب.'
                                  : 'For gatherings, events, and daily availability, message us directly on WhatsApp.'}
                              </p>
                              <a
                                href={`https://wa.me/${CAFE_INFO.phoneIntl}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-3.5 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#faf5ec] px-4 text-xs font-semibold text-[#331014] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-accent"
                              >
                                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                                {isAr ? 'تواصل عبر واتساب' : 'Message on WhatsApp'}
                              </a>
                            </div>
                            <span aria-hidden="true" className="bg-leopard-strip absolute inset-x-0 bottom-0 h-1.5" />
                          </div>

                          <div className="flex flex-col justify-between gap-3">
                            {categoryItems.map((item) => (
                              <MenuItemCard
                                key={item.id}
                                item={item}
                                locale={locale}
                                quantityInCart={itemQuantityMap.get(item.id) ?? 0}
                                onSelect={setSelectedItem}
                                onQuickAdd={handleQuickAdd}
                                onQuickDecrement={handleQuickDecrement}
                              />
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
                          {categoryItems.map((item) => (
                            <MenuItemCard
                              key={item.id}
                              item={item}
                              locale={locale}
                              quantityInCart={itemQuantityMap.get(item.id) ?? 0}
                              onSelect={setSelectedItem}
                              onQuickAdd={handleQuickAdd}
                              onQuickDecrement={handleQuickDecrement}
                            />
                          ))}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>

              {/* Official Brewd Framed Wall Story Quote */}
              <section aria-label={isAr ? 'قصتنا' : 'Our Story'} className="mt-12">
                <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-card px-6 py-8 text-center shadow-card sm:px-12 sm:py-10">
                  <span aria-hidden="true" className="bg-parchment-brewd pointer-events-none absolute inset-0 opacity-25 dark:opacity-[0.06]" />
                  <div className="relative z-10 mx-auto max-w-2xl">
                    <div className="flex items-center justify-center gap-2 text-primary">
                      <BrewdMonogram className="h-9 w-auto" />
                      <BrewdWordmark className="h-8 w-auto" />
                    </div>
                    <blockquote className="mt-4 text-sm leading-loose font-medium text-foreground/90 sm:text-base">
                      “{isAr ? CAFE_INFO.storyQuote.ar : CAFE_INFO.storyQuote.en}”
                    </blockquote>
                  </div>
                </div>
              </section>

              {/* Verified Reviews Section */}
              <ReviewsSection locale={locale} />
            </>
          )}
        </main>

        {/* Footer */}
        <footer className="relative z-10 border-t border-primary/20 bg-card/90 pb-24">
          <div aria-hidden="true" className="bg-leopard-strip h-1 w-full opacity-90" />
          <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <BrewdBadge className="h-9 w-9" />
                <div className="flex flex-col items-start text-primary" dir="ltr">
                  <BrewdWordmark className="h-6 w-auto" />
                  <span className="mt-0.5 text-[10px] font-medium tracking-[0.28em] text-muted-foreground uppercase">
                    BREWD · RIYADH
                  </span>
                </div>
              </div>
              <p className="pt-1 text-xs leading-relaxed text-muted-foreground">
                {isAr ? CAFE_INFO.address.ar : CAFE_INFO.address.en}
              </p>
              <p className="text-xs text-muted-foreground/85">
                {isAr
                  ? 'الأسعار بالريال السعودي شاملة ضريبة القيمة المضافة ١٥٪ · قد تختلف أسعار تطبيقات التوصيل عن أسعار الفرع.'
                  : 'Prices are in SAR and include 15% VAT · Delivery app prices may differ from in-store prices.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-92 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                {isAr ? 'باركود الطاولات والطباعة' : 'Table QR & Print'}
              </button>
              <a
                href={CAFE_INFO.keetaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-primary/30 bg-secondary/70 px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
              >
                {isAr ? 'اطلب عبر كيتا' : 'Order on Keeta'}
                <ExternalLink className="h-3.5 w-3.5 text-accent-strong" aria-hidden="true" />
              </a>
              <a
                href={`tel:+${CAFE_INFO.phoneIntl}`}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 text-xs font-medium text-foreground tabular-nums transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                dir="ltr"
              >
                <Phone className="h-3.5 w-3.5 text-accent-strong" aria-hidden="true" />
                {CAFE_INFO.phoneDisplay}
              </a>
              <button
                type="button"
                onClick={() => setInfoOpen(true)}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Info className="h-3.5 w-3.5 text-accent-strong" aria-hidden="true" />
                {isAr ? 'معلومات الفرع' : 'Branch Info'}
              </button>
            </div>
          </div>
        </footer>

        {/* Floating Bottom Cart Summary Bar */}
        <FloatingCartBar
          count={cartCount}
          total={cartTotal}
          hasUnpriced={cartHasUnpriced}
          locale={locale}
          onOpen={() => setCartOpen(true)}
        />

        {/* Adaptive Sheets */}
        <ItemDetailSheet
          item={selectedItem}
          locale={locale}
          onClose={() => setSelectedItem(null)}
          onAddToCart={handleAddToCart}
        />

        <CartSheet
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          locale={locale}
          items={cart}
          tableNumber={tableNumber}
          onTableNumberChange={setTableNumber}
          onUpdateQuantity={handleUpdateCartQuantity}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={handleClearCart}
        />

        <QrShareSheet
          open={qrOpen}
          onClose={() => setQrOpen(false)}
          locale={locale}
          initialTable={tableNumber}
          onPrintTableChange={handlePrintTableChange}
        />

        <CafeInfoSheet open={infoOpen} onClose={() => setInfoOpen(false)} locale={locale} />
      </div>

      {/* Print-only QR Table Stand */}
      <PrintQrCard
        url={printQrData.url}
        table={printQrData.table}
        phone={CAFE_INFO.phoneDisplay}
        address={CAFE_INFO.address.ar}
      />
    </>
  );
}
