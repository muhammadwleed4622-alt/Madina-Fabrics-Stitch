import {
  ArrowRight,
  Check,
  MessageCircle,
  Ruler,
  Scissors,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AdminPortal } from './components/AdminPortal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutView, type CheckoutDraft } from './components/CheckoutView';
import { Header, type AppRoute } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { ProductDetailView } from './components/ProductDetailView';
import { ShopInfoView, TrackOrderView } from './components/TrackAndInfoView';
import { COPY } from './i18n';
import type { CartItem, Category, Language, Order, Product, ShopSettings } from './types';
import { formatPkr, getEffectivePrice } from './utils/format';

const HERO_IMAGE = '/src/assets/images/hero_fabric_atelier_1796657302509.jpg';
const STITCH_SPOTLIGHT_IMAGE = '/src/assets/images/stitched_shalwar_kameez_1796657305978.jpg';

const STORAGE_LANG_KEY = 'madina_lang';
const STORAGE_CART_KEY = 'madina_cart';

function readStoredLang(): Language {
  try {
    const val = localStorage.getItem(STORAGE_LANG_KEY);
    return val === 'ur' ? 'ur' : 'en';
  } catch {
    return 'en';
  }
}

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(readStoredLang);
  const [route, setRoute] = useState<AppRoute>('home');
  const [cart, setCart] = useState<CartItem[]>(readStoredCart);
  const [cartOpen, setCartOpen] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Catalogue filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'fabric' | 'readymade' | 'stitching'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [materialFilter, setMaterialFilter] = useState<string>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'newest'>('featured');

  // Persist checkout draft across language changes
  const [checkoutDraft, setCheckoutDraft] = useState<CheckoutDraft>({
    name: '',
    phone: '',
    email: '',
    city: 'Quetta',
    address: '',
    preferredContact: 'whatsapp',
    deliveryMethod: 'delivery',
    notes: '',
    paymentMethod: 'cod',
    paymentReferenceNote: '',
  });

  const t = COPY[lang];

  const loadStorefront = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await fetch('/api/storefront');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setCategories(data.categories || []);
      setProducts(data.products || []);
      setSettings(data.settings || null);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStorefront();
  }, []);

  const handleLanguageChange = (next: Language) => {
    setLang(next);
    try {
      localStorage.setItem(STORAGE_LANG_KEY, next);
    } catch {
      // ignore storage quota errors
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const handleNavigate = (nextRoute: AppRoute) => {
    setSelectedProduct(null);
    if (nextRoute === 'stitching') {
      setTypeFilter('stitching');
    } else if (nextRoute === 'catalogue' && typeFilter === 'stitching') {
      setTypeFilter('all');
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (newItem: CartItem) => {
    setCart((prev) => {
      // Merge identical fabric/readymade items; keep custom stitched items separate
      if (!newItem.measurements) {
        const existingIdx = prev.findIndex(
          (i) =>
            i.productId === newItem.productId &&
            i.selectedColor === newItem.selectedColor &&
            i.selectedSize === newItem.selectedSize &&
            !i.measurements
        );
        if (existingIdx !== -1) {
          const copy = [...prev];
          copy[existingIdx] = {
            ...copy[existingIdx],
            quantity: Number((copy[existingIdx].quantity + newItem.quantity).toFixed(2)),
          };
          return copy;
        }
      }
      return [...prev, newItem];
    });
  };

  const handleUpdateCartQty = (cartItemId: string, nextQty: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.cartItemId !== cartItemId) return item;
        const prod = products.find((p) => p.id === item.productId);
        if (!prod) return item;
        const clamped = Math.max(prod.minQty, Math.min(prod.stock || prod.minQty, nextQty));
        return { ...item, quantity: clamped };
      })
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handleOrderPlaced = (_order: Order) => {
    setCart([]);
    loadStorefront();
  };

  const materialsList = useMemo(() => {
    const unique = new Set(products.map((p) => p.material).filter(Boolean));
    return Array.from(unique);
  }, [products]);

  const filteredCatalogue = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const maxP = maxPrice ? Number(maxPrice) : Infinity;

    const list = products.filter((p) => {
      if (typeFilter !== 'all' && p.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && p.categoryId !== categoryFilter) return false;
      if (materialFilter !== 'all' && p.material !== materialFilter) return false;
      if (inStockOnly && p.stock <= 0) return false;
      const { price } = getEffectivePrice(p);
      if (Number.isFinite(maxP) && price > maxP) return false;
      if (q) {
        const hay = `${p.name} ${p.descriptionEn} ${p.descriptionUr} ${p.material} ${p.sku}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'price_asc') return getEffectivePrice(a).price - getEffectivePrice(b).price;
      if (sortBy === 'price_desc') return getEffectivePrice(b).price - getEffectivePrice(a).price;
      if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
      return Number(b.featured) - Number(a.featured);
    });
  }, [
    products,
    typeFilter,
    categoryFilter,
    materialFilter,
    inStockOnly,
    maxPrice,
    searchQuery,
    sortBy,
  ]);

  const featuredProducts = useMemo(() => {
    const picks = products.filter((p) => p.featured || p.newArrival || p.bestSeller);
    return picks.slice(0, 6);
  }, [products]);

  const stitchingProducts = useMemo(
    () => products.filter((p) => p.type === 'stitching'),
    [products]
  );

  const resetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setMaterialFilter('all');
    setInStockOnly(false);
    setMaxPrice('');
    setSortBy('featured');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F2744]">
      <Header
        lang={lang}
        onChangeLang={handleLanguageChange}
        route={route}
        onNavigate={handleNavigate}
        cartCount={cart.length}
        onOpenCart={() => setCartOpen(true)}
        settings={settings}
      />

      <main className="flex-1">
        {loading && !settings ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-20 text-center">
            <div className="w-8 h-8 border-2 border-[#0D7377] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-[#475569]">{t.loadingStore}</p>
          </div>
        ) : loadError || !settings ? (
          <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
            <p className="text-base font-semibold text-[#0F2744]">{t.loadErrorTitle}</p>
            <button
              type="button"
              onClick={loadStorefront}
              className="px-5 py-2.5 bg-[#0D7377] text-white text-sm font-medium rounded-md cursor-pointer"
            >
              {t.retry}
            </button>
          </div>
        ) : selectedProduct ? (
          <ProductDetailView
            product={selectedProduct}
            category={categories.find((c) => c.id === selectedProduct.categoryId)}
            lang={lang}
            onBack={() => setSelectedProduct(null)}
            onAddToCart={handleAddToCart}
          />
        ) : route === 'checkout' ? (
          <CheckoutView
            lang={lang}
            cart={cart}
            settings={settings}
            draft={checkoutDraft}
            onChangeDraft={setCheckoutDraft}
            onBack={() => setCartOpen(true)}
            onOrderPlaced={handleOrderPlaced}
            onContinueShopping={() => handleNavigate('home')}
          />
        ) : route === 'track' ? (
          <TrackOrderView lang={lang} />
        ) : route === 'info' ? (
          <ShopInfoView lang={lang} settings={settings} />
        ) : route === 'admin' ? (
          <AdminPortal lang={lang} onStoreUpdated={loadStorefront} />
        ) : route === 'catalogue' || route === 'stitching' ? (
          /* CATALOGUE & CUSTOM STITCHING DIRECTORY */
          <section className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5DFD3] pb-6">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F2744]">
                  {route === 'stitching' ? t.navStitching : t.catalogueHeading}
                </h1>
                <p className="text-sm text-[#475569] mt-1">
                  {route === 'stitching' ? t.stitchingSpotlightBody : t.catalogueSub}
                </p>
              </div>
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#D8D0C2] rounded-md focus:outline-none focus:border-[#0D7377]"
                />
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="bg-white border border-[#E5DFD3] rounded-lg p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1 p-1 bg-[#F3EFE7] rounded-md">
                  {(
                    [
                      ['all', t.filterAllTypes],
                      ['fabric', t.filterFabric],
                      ['readymade', t.filterReadymade],
                      ['stitching', t.filterStitching],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setTypeFilter(val)}
                      className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        typeFilter === val
                          ? 'bg-white text-[#0F2744] shadow-sm'
                          : 'text-[#475569] hover:text-[#0F2744]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0F2744] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="accent-[#0D7377]"
                    />
                    <span>{t.filterInStockOnly}</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3 border-t border-[#F1ECE2]">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3 py-2 text-xs sm:text-sm bg-[#FAF8F4] border border-[#D8D0C2] rounded-md"
                >
                  <option value="all">{t.filterAllCategories}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === 'ur' ? c.nameUr : c.nameEn}
                    </option>
                  ))}
                </select>

                <select
                  value={materialFilter}
                  onChange={(e) => setMaterialFilter(e.target.value)}
                  className="px-3 py-2 text-xs sm:text-sm bg-[#FAF8F4] border border-[#D8D0C2] rounded-md"
                >
                  <option value="all">{t.filterAllMaterials}</option>
                  {materialsList.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder={t.maxPriceLabel}
                  className="px-3 py-2 text-xs sm:text-sm bg-[#FAF8F4] border border-[#D8D0C2] rounded-md font-mono-num"
                />

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="px-3 py-2 text-xs sm:text-sm bg-[#FAF8F4] border border-[#D8D0C2] rounded-md"
                >
                  <option value="featured">{t.sortFeatured}</option>
                  <option value="price_asc">{t.sortPriceLow}</option>
                  <option value="price_desc">{t.sortPriceHigh}</option>
                  <option value="newest">{t.sortNewest}</option>
                </select>
              </div>
            </div>

            {filteredCatalogue.length === 0 ? (
              <div className="bg-white border border-[#E5DFD3] rounded-lg p-12 text-center space-y-4">
                <p className="text-base text-[#475569]">{t.noProductsMatch}</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 bg-[#0F2744] text-white text-sm font-medium rounded-md cursor-pointer"
                >
                  {t.resetFilters}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {filteredCatalogue.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    category={categories.find((c) => c.id === product.categoryId)}
                    lang={lang}
                    onSelect={(p) => {
                      setSelectedProduct(p);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          /* HOME PAGE (Hero -> Featured Collection -> Custom Stitching Atelier) */
          <div className="space-y-16 pb-16">
            {/* 1. Storefront Hero Split */}
            <section className="bg-white border-b border-[#E5DFD3]">
              <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 lg:py-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                  <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                    <p className="text-xs font-semibold tracking-wide text-[#9A7432]">
                      {t.heroKicker}
                    </p>
                    <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#0F2744] leading-[1.12] text-balance">
                      {lang === 'ur' ? settings.heroTitleUr : settings.heroTitleEn}
                    </h1>
                    <p className="text-base text-[#475569] leading-relaxed max-w-xl">
                      {lang === 'ur' ? settings.heroSubtitleUr : settings.heroSubtitleEn}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => handleNavigate('catalogue')}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-[#0D7377] hover:bg-[#0A5C60] text-white text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>{t.shopNow}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNavigate('stitching')}
                        className="inline-flex items-center gap-2 px-5 py-3 border border-[#0F2744] text-[#0F2744] hover:bg-[#0F2744] hover:text-white text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Scissors className="w-4 h-4" />
                        <span>{t.exploreStitching}</span>
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-6">
                    <div className="h-full min-h-[280px] sm:min-h-[360px] rounded-lg overflow-hidden border border-[#E5DFD3] bg-[#F3EFE7]">
                      <img
                        src={HERO_IMAGE}
                        alt="Folded cotton and linen fabrics with brass tailoring shears at Madina Fabrics and Stitch"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                {/* Full-width 4-item trust strip below hero split */}
                <div className="mt-10 pt-8 border-t border-[#F1ECE2] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
                  <div className="flex items-center gap-3">
                    <Ruler className="w-5 h-5 text-[#0D7377] shrink-0" />
                    <span className="font-medium text-[#0F2744]">{t.trustCutToMeasure}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-[#0D7377] shrink-0" />
                    <span className="font-medium text-[#0F2744]">{t.trustClearPkr}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-[#0D7377] shrink-0" />
                    <span className="font-medium text-[#0F2744]">{t.trustConfirmBeforeCut}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Truck className="w-5 h-5 text-[#0D7377] shrink-0" />
                    <span className="font-medium text-[#0F2744]">{t.trustPickupAndDelivery}</span>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Featured Collection Grid + Department Jump Links */}
            <section className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F2744]">
                    {t.featuredHeading}
                  </h2>
                  <p className="text-sm text-[#475569] mt-1">{t.featuredSub}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleNavigate('catalogue')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0D7377] hover:underline cursor-pointer shrink-0"
                >
                  <span>{t.viewAllCatalogue}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Clean interactive department strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setCategoryFilter(c.id);
                      setTypeFilter('all');
                      setRoute('catalogue');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="p-4 bg-white border border-[#E5DFD3] hover:border-[#0D7377] rounded-lg text-left transition-colors cursor-pointer"
                  >
                    <p className="font-semibold text-sm text-[#0F2744]">
                      {lang === 'ur' ? c.nameUr : c.nameEn}
                    </p>
                    <p className="text-xs text-[#64748B] mt-1 line-clamp-2">
                      {lang === 'ur' ? c.descriptionUr : c.descriptionEn}
                    </p>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {featuredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    category={categories.find((c) => c.id === product.categoryId)}
                    lang={lang}
                    onSelect={(p) => {
                      setSelectedProduct(p);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                ))}
              </div>
            </section>

            {/* 3. Custom Stitching Atelier Spotlight */}
            <section className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="bg-[#0F2744] text-[#FAF8F4] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-5">
                  <p className="text-xs font-semibold tracking-wide text-[#D6B46E]">
                    {t.stitchingSpotlightKicker}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white leading-tight text-balance">
                    {t.stitchingSpotlightTitle}
                  </h2>
                  <p className="text-sm sm:text-base text-[#D6CFC2] leading-relaxed max-w-xl">
                    {t.stitchingSpotlightBody}
                  </p>
                  {stitchingProducts.length > 0 && (
                    <div className="flex flex-wrap gap-4 pt-2">
                      {stitchingProducts.slice(0, 2).map((sp) => (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() => {
                            setSelectedProduct(sp);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="px-4 py-2.5 bg-[#193B66] hover:bg-[#0D7377] border border-[#2C5282] rounded-md text-left transition-colors cursor-pointer"
                        >
                          <p className="text-xs font-semibold text-white">{sp.name}</p>
                          <p className="font-mono-num text-xs text-[#D6B46E] mt-0.5">
                            {formatPkr(sp.pricePkr)} + {formatPkr(sp.stitchingFeePkr || 0)} stitch
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => handleNavigate('stitching')}
                      className="inline-flex items-center gap-2 px-5 py-3 bg-[#0D7377] hover:bg-[#0A5C60] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                    >
                      <span>{t.stitchingSpotlightCta}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="lg:col-span-5 min-h-[260px]">
                  <img
                    src={STITCH_SPOTLIGHT_IMAGE}
                    alt="Custom tailored navy Shalwar Kameez folded cleanly"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Quiet Shop Footer */}
      <footer className="bg-[#0F2744] text-[#D6CFC2] border-t border-[#1E3A5F] mt-auto no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 grid grid-cols-1 md:grid-cols-12 gap-8 text-sm">
          <div className="md:col-span-5 space-y-2">
            <p className="font-display text-2xl font-semibold text-white">
              {settings ? (lang === 'ur' ? settings.shopNameUr : settings.shopNameEn) : t.brandShort}
            </p>
            <p className="text-xs leading-relaxed text-[#B8C4D4]">
              {settings ? (lang === 'ur' ? settings.taglineUr : settings.taglineEn) : ''}
            </p>
            {settings && (
              <p className="text-xs text-[#B8C4D4] pt-2">
                {lang === 'ur' ? settings.addressUr : settings.addressEn}
              </p>
            )}
          </div>

          <div className="md:col-span-4 space-y-2 text-xs">
            <p className="font-semibold text-white">{t.openingHoursLabel}</p>
            <p className="text-[#B8C4D4] leading-relaxed">
              {settings ? (lang === 'ur' ? settings.openingHoursUr : settings.openingHoursEn) : ''}
            </p>
            {settings && (
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <span className="font-mono-num text-white">{settings.phone}</span>
                {settings.whatsappNumber && (
                  <a
                    href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#7FD1D4] hover:underline"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="md:col-span-3 flex flex-col items-start md:items-end gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleNavigate('catalogue')}
              className="hover:text-white cursor-pointer"
            >
              {t.navCatalogue}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('track')}
              className="hover:text-white cursor-pointer"
            >
              {t.navTrack}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('info')}
              className="hover:text-white cursor-pointer"
            >
              {t.navInfo}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('admin')}
              className="text-[#D6B46E] hover:underline pt-1 cursor-pointer"
            >
              {t.navStaff} Portal
            </button>
          </div>
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        lang={lang}
        items={cart}
        products={products}
        settings={settings}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onProceedCheckout={() => handleNavigate('checkout')}
        onBrowseCatalogue={() => handleNavigate('catalogue')}
      />
    </div>
  );
}
