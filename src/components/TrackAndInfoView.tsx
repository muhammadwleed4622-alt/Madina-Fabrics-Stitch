import { Clock, MapPin, MessageCircle, Phone, Search } from 'lucide-react';
import { useState } from 'react';
import { findLocalOrderFallback } from '../data/localStorefront';
import { COPY } from '../i18n';
import type { Language, Order, ShopSettings } from '../types';
import { formatPkr } from '../utils/format';

export function TrackOrderView({ lang }: { lang: Language }) {
  const t = COPY[lang];
  const [reference, setReference] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Pick<
    Order,
    'reference' | 'createdAt' | 'status' | 'statusHistory' | 'items' | 'subtotalPkr' | 'deliveryFeePkr' | 'totalPkr' | 'payment'
  > & { customer: { name: string; city: string; deliveryMethod: string } } | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const params = new URLSearchParams({ reference: reference.trim(), phone: phone.trim() });
      const res = await fetch(`/api/orders/track?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        const localMatch = findLocalOrderFallback(reference, phone);
        if (localMatch) {
          setResult(localMatch);
        } else {
          setError(data.error || 'Order not found.');
        }
      } else {
        setResult(data.order);
      }
    } catch {
      const localMatch = findLocalOrderFallback(reference, phone);
      if (localMatch) {
        setResult(localMatch);
      } else {
        setError('Order not found. Please check your reference and mobile number.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F2744]">
          {t.trackTitle}
        </h1>
        <p className="text-sm text-[#475569] mt-1">{t.trackSub}</p>
      </div>

      <form
        onSubmit={handleTrack}
        className="bg-white border border-[#E5DFD3] rounded-lg p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
      >
        <div className="sm:col-span-5">
          <label className="block text-xs font-medium text-[#0F2744] mb-1">
            {t.orderRefLabel}
          </label>
          <input
            type="text"
            required
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder={t.trackRefPlaceholder}
            className="w-full px-3.5 py-2.5 text-sm border border-[#D8D0C2] rounded-md font-mono-num bg-[#FAF8F4] focus:bg-white"
          />
        </div>
        <div className="sm:col-span-5">
          <label className="block text-xs font-medium text-[#0F2744] mb-1">
            {t.mobileLabel}
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t.trackPhonePlaceholder}
            className="w-full px-3.5 py-2.5 text-sm border border-[#D8D0C2] rounded-md font-mono-num bg-[#FAF8F4] focus:bg-white"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#0D7377] hover:bg-[#0A5C60] text-white text-sm font-medium rounded-md inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? '...' : t.trackSubmit}</span>
          </button>
        </div>
      </form>

      {error && (
        <p role="alert" className="text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 rounded-md">
          {error}
        </p>
      )}

      {result && (
        <div className="bg-white border border-[#E5DFD3] rounded-lg p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5DFD3]">
            <div>
              <p className="text-xs text-[#64748B]">{t.orderRefLabel}</p>
              <p className="font-mono-num text-xl font-semibold text-[#0F2744]">
                {result.reference}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#64748B]">Current Status</p>
              <p className="text-base font-semibold text-[#0D7377]">
                {t.orderStatuses[result.status]}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#0F2744]">Status History</p>
            <div className="space-y-2">
              {result.statusHistory.map((h, i) => (
                <div key={i} className="flex items-center justify-between text-xs text-[#475569] py-1 border-b border-[#F8F5EE]">
                  <span className="font-medium text-[#0F2744]">{t.orderStatuses[h.status]}</span>
                  <span className="font-mono-num text-[#64748B]">
                    {new Date(h.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#0F2744]">Items</p>
            {result.items.map((item, i) => (
              <div key={i} className="flex justify-between text-sm text-[#475569]">
                <span>
                  {item.name} ({item.quantity} {t.unitNames[item.unit]})
                </span>
                <span className="font-mono-num font-medium text-[#0F2744]">
                  {formatPkr(item.lineTotalPkr)}
                </span>
              </div>
            ))}
            <div className="flex justify-between text-sm font-semibold text-[#0F2744] pt-2 border-t border-[#E5DFD3]">
              <span>{t.totalLabel}</span>
              <span className="font-mono-num">{formatPkr(result.totalPkr)}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function ShopInfoView({ lang, settings }: { lang: Language; settings: ShopSettings }) {
  const t = COPY[lang];
  const [tab, setTab] = useState<'about' | 'delivery' | 'privacy' | 'faqs'>('about');
  const waDigits = settings.whatsappNumber.replace(/\D/g, '');

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F2744]">
          {t.infoTitle}
        </h1>
      </div>

      <div className="flex flex-wrap gap-1 p-1 bg-[#EFE9DD] rounded-lg w-fit">
        {(
          [
            ['about', t.aboutTab],
            ['delivery', t.deliveryReturnsTab],
            ['privacy', t.privacyTab],
            ['faqs', t.faqsTab],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tab === id ? 'bg-white text-[#0F2744] shadow-sm' : 'text-[#475569] hover:text-[#0F2744]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'about' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-7 bg-white border border-[#E5DFD3] rounded-lg p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#0F2744]">
              {lang === 'ur' ? settings.shopNameUr : settings.shopNameEn}
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              {lang === 'ur' ? settings.aboutUr : settings.aboutEn}
            </p>
          </div>

          <div className="md:col-span-5 bg-white border border-[#E5DFD3] rounded-lg p-6 space-y-5 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#0D7377] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#0F2744]">{t.shopAddressLabel}</p>
                <p className="text-[#475569] mt-0.5">
                  {lang === 'ur' ? settings.addressUr : settings.addressEn}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#0D7377] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#0F2744]">{t.openingHoursLabel}</p>
                <p className="text-[#475569] mt-0.5">
                  {lang === 'ur' ? settings.openingHoursUr : settings.openingHoursEn}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#0D7377] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#0F2744]">{t.contactDirectLabel}</p>
                <p className="text-[#475569] font-mono-num mt-0.5">{settings.phone}</p>
                <p className="text-[#475569] text-xs mt-0.5">{settings.email}</p>
                {waDigits && (
                  <a
                    href={`https://wa.me/${waDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mt-2 text-xs font-medium text-[#0D7377] hover:underline"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'delivery' && (
        <div className="bg-white border border-[#E5DFD3] rounded-lg p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#0F2744]">
              {t.deliveryReturnsTab}
            </h2>
            <p className="text-sm sm:text-base text-[#475569] mt-2 leading-relaxed">
              {lang === 'ur' ? settings.deliveryPolicyUr : settings.deliveryPolicyEn}
            </p>
          </div>
          <div className="pt-5 border-t border-[#E5DFD3]">
            <h3 className="text-base font-semibold text-[#0F2744]">Exchange & Returns</h3>
            <p className="text-sm sm:text-base text-[#475569] mt-2 leading-relaxed">
              {lang === 'ur' ? settings.returnsPolicyUr : settings.returnsPolicyEn}
            </p>
          </div>
          <div className="pt-5 border-t border-[#E5DFD3]">
            <h3 className="text-base font-semibold text-[#0F2744] mb-3">Delivery Rates by City</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {settings.cityDeliveryFees.map((c) => (
                <div key={c.city} className="p-3 bg-[#FAF8F4] border border-[#E5DFD3] rounded text-sm">
                  <p className="font-medium text-[#0F2744]">{c.city}</p>
                  <p className="font-mono-num text-xs text-[#0D7377] mt-0.5">{formatPkr(c.feePkr)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'privacy' && (
        <div className="bg-white border border-[#E5DFD3] rounded-lg p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#0F2744]">
            {t.privacyTab}
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            {lang === 'ur' ? settings.privacyNoticeUr : settings.privacyNoticeEn}
          </p>
        </div>
      )}

      {tab === 'faqs' && (
        <div className="space-y-3">
          {settings.faqs.map((faq) => (
            <div key={faq.id} className="bg-white border border-[#E5DFD3] rounded-lg p-5">
              <h3 className="text-base font-semibold text-[#0F2744]">
                {lang === 'ur' ? faq.questionUr : faq.questionEn}
              </h3>
              <p className="text-sm text-[#475569] mt-2 leading-relaxed">
                {lang === 'ur' ? faq.answerUr : faq.answerEn}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
