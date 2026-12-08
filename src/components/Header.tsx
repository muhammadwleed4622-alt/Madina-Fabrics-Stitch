import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { COPY } from '../i18n';
import type { Language, ShopSettings } from '../types';
import { formatPkr } from '../utils/format';

export type AppRoute = 'home' | 'catalogue' | 'stitching' | 'track' | 'info' | 'admin' | 'checkout';

interface HeaderProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
  settings: ShopSettings | null;
}

export function Header({
  lang,
  onChangeLang,
  route,
  onNavigate,
  cartCount,
  onOpenCart,
  settings,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = COPY[lang];

  const navItems: Array<{ id: AppRoute; label: string }> = [
    { id: 'home', label: t.navHome },
    { id: 'catalogue', label: t.navCatalogue },
    { id: 'stitching', label: t.navStitching },
    { id: 'track', label: t.navTrack },
    { id: 'info', label: t.navInfo },
  ];

  const thresholdText = settings
    ? formatPkr(settings.freeDeliveryThresholdPkr)
    : 'Rs. 8,000';

  const handleNav = (target: AppRoute) => {
    onNavigate(target);
    setMobileOpen(false);
  };

  return (
    <div className="sticky top-0 z-40 no-print">
      {/* Slim 32px bilingual utility strip */}
      <div className="bg-[#0F2744] text-[#FAF8F4] h-8 px-4 sm:px-6 flex items-center justify-between text-xs border-b border-[#1E3A5F]">
        <p className="truncate pr-3 text-[#E5DFD3]">
          {t.topUtilityNote} {thresholdText}
        </p>
        <div
          role="group"
          aria-label="Language switch"
          className="flex items-center gap-1 shrink-0 bg-[#163459] p-0.5 rounded"
        >
          <button
            type="button"
            onClick={() => onChangeLang('en')}
            className={`px-2 py-0.5 text-[11px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              lang === 'en'
                ? 'bg-[#FAF8F4] text-[#0F2744]'
                : 'text-[#D6CFC2] hover:text-white'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onChangeLang('ur')}
            className={`px-2 py-0.5 text-[11px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              lang === 'ur'
                ? 'bg-[#FAF8F4] text-[#0F2744]'
                : 'text-[#D6CFC2] hover:text-white'
            }`}
          >
            Roman Urdu
          </button>
        </div>
      </div>

      {/* Main 3-zone header (56px) */}
      <header className="bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#E5DFD3] h-14 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 -ml-2 text-[#0F2744] hover:bg-[#EFE9DD] rounded-md cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#0F2744] whitespace-nowrap shrink-0 cursor-pointer text-left"
            >
              {t.brandShort}
            </button>
          </div>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#0D7377] text-[#0F2744] font-semibold'
                      : 'border-transparent text-[#475569] hover:text-[#0F2744] hover:border-[#B8924A]/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (Bag / Cart) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#0D7377] hover:bg-[#0A5C60] text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{t.cartButton}</span>
              <span className="font-mono-num text-xs bg-white/20 px-1.5 py-0.5 rounded">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#FAF8F4] border-b border-[#E5DFD3] px-4 py-3 space-y-1 shadow-sm">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium flex items-center justify-between cursor-pointer ${
                route === item.id
                  ? 'bg-[#0F2744] text-white'
                  : 'text-[#0F2744] hover:bg-[#EFE9DD]'
              }`}
            >
              <span>{item.label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleNav('admin')}
            className="w-full text-left px-3 py-2.5 rounded-md text-sm font-medium text-[#475569] hover:bg-[#EFE9DD] cursor-pointer border-t border-[#E5DFD3] mt-2 pt-3"
          >
            {t.navStaff}
          </button>
        </div>
      )}
    </div>
  );
}
