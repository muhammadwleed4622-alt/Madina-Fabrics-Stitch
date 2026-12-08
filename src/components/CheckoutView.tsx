import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { computeLocalQuote, saveLocalOrderFallback } from '../data/localStorefront';
import { COPY } from '../i18n';
import type {
  CartItem,
  CartQuoteResponse,
  Language,
  Order,
  PaymentMethod,
  Product,
  ShopSettings,
} from '../types';
import { formatPkr } from '../utils/format';

export interface CheckoutDraft {
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  preferredContact: 'whatsapp' | 'phone' | 'sms';
  deliveryMethod: 'delivery' | 'pickup';
  notes: string;
  paymentMethod: PaymentMethod;
  paymentReferenceNote: string;
}

interface CheckoutViewProps {
  lang: Language;
  cart: CartItem[];
  products: Product[];
  settings: ShopSettings;
  draft: CheckoutDraft;
  onChangeDraft: (next: CheckoutDraft) => void;
  onBack: () => void;
  onOrderPlaced: (order: Order) => void;
  onContinueShopping: () => void;
}

export function CheckoutView({
  lang,
  cart,
  products,
  settings,
  draft,
  onChangeDraft,
  onBack,
  onOrderPlaced,
  onContinueShopping,
}: CheckoutViewProps) {
  const t = COPY[lang];
  const [quote, setQuote] = useState<CartQuoteResponse | null>(() =>
    cart.length > 0
      ? computeLocalQuote(cart, products, settings, draft.city, draft.deliveryMethod)
      : null
  );
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [priceChangedAlert, setPriceChangedAlert] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const fetchQuote = async (city: string, deliveryMethod: 'delivery' | 'pickup') => {
    if (cart.length === 0) {
      setQuote(null);
      setQuoteLoading(false);
      return;
    }
    const localQuote = computeLocalQuote(cart, products, settings, city, deliveryMethod);
    setQuote(localQuote);
    try {
      const res = await fetch('/api/cart/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart, city, deliveryMethod }),
      });
      if (res.ok) {
        const data = (await res.json()) as CartQuoteResponse;
        setQuote(data);
      }
    } catch {
      // Keep local quote silently on network error
    } finally {
      setQuoteLoading(false);
    }
  };

  useEffect(() => {
    if (!confirmedOrder) {
      fetchQuote(draft.city, draft.deliveryMethod);
    }
  }, [cart, draft.city, draft.deliveryMethod]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setPriceChangedAlert(false);

    if (!draft.name.trim() || draft.name.trim().length < 2) {
      setErrorMsg(lang === 'ur' ? 'Barah-e-karam apna poora naam likhein.' : 'Please enter your full name.');
      return;
    }
    const digits = draft.phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) {
      setErrorMsg(
        lang === 'ur'
          ? 'Sahi mobile number darj karein (misal: 0300-1234567).'
          : 'Please enter a valid mobile number (e.g. 0300-1234567).'
      );
      return;
    }
    if (draft.deliveryMethod === 'delivery' && (!draft.city.trim() || draft.address.trim().length < 5)) {
      setErrorMsg(
        lang === 'ur'
          ? 'Delivery ke liye shehar aur poora address lazmi hai.'
          : 'City and full delivery address are required for home delivery.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            name: draft.name,
            phone: draft.phone,
            email: draft.email || undefined,
            city: draft.city,
            address: draft.address,
            preferredContact: draft.preferredContact,
            deliveryMethod: draft.deliveryMethod,
            notes: draft.notes || undefined,
          },
          items: cart,
          paymentMethod: draft.paymentMethod,
          paymentReferenceNote: draft.paymentReferenceNote || undefined,
          expectedTotalPkr: quote?.totalPkr,
        }),
      });
      const data = await res.json();
      if (res.status === 409 && data.quote) {
        setQuote(data.quote);
        setPriceChangedAlert(true);
        setErrorMsg(data.error || t.priceChangedNotice);
      } else if (res.status >= 500) {
        const fallbackQuote =
          quote ||
          computeLocalQuote(cart, products, settings, draft.city, draft.deliveryMethod);
        const fallbackOrder = saveLocalOrderFallback({
          customer: {
            name: draft.name.trim(),
            phone: draft.phone.trim(),
            email: draft.email || undefined,
            city: draft.deliveryMethod === 'pickup' ? 'Quetta (Pickup)' : draft.city,
            address:
              draft.deliveryMethod === 'pickup' ? settings.addressEn : draft.address.trim(),
            preferredContact: draft.preferredContact,
            deliveryMethod: draft.deliveryMethod,
            notes: draft.notes || undefined,
          },
          quote: fallbackQuote,
          paymentMethod: draft.paymentMethod,
          paymentReferenceNote: draft.paymentReferenceNote || undefined,
        });
        setConfirmedOrder(fallbackOrder);
        onOrderPlaced(fallbackOrder);
      } else if (!res.ok) {
        setErrorMsg(data.error || 'Could not place order.');
      } else {
        setConfirmedOrder(data.order);
        onOrderPlaced(data.order);
      }
    } catch {
      const fallbackQuote =
        quote || computeLocalQuote(cart, products, settings, draft.city, draft.deliveryMethod);
      const fallbackOrder = saveLocalOrderFallback({
        customer: {
          name: draft.name.trim(),
          phone: draft.phone.trim(),
          email: draft.email || undefined,
          city: draft.deliveryMethod === 'pickup' ? 'Quetta (Pickup)' : draft.city,
          address:
            draft.deliveryMethod === 'pickup' ? settings.addressEn : draft.address.trim(),
          preferredContact: draft.preferredContact,
          deliveryMethod: draft.deliveryMethod,
          notes: draft.notes || undefined,
        },
        quote: fallbackQuote,
        paymentMethod: draft.paymentMethod,
        paymentReferenceNote: draft.paymentReferenceNote || undefined,
      });
      setConfirmedOrder(fallbackOrder);
      onOrderPlaced(fallbackOrder);
    } finally {
      setSubmitting(false);
    }
  };

  // Order Confirmation Receipt Screen
  if (confirmedOrder) {
    const waDigits = settings.whatsappNumber.replace(/\D/g, '');
    const waMessage = encodeURIComponent(
      `Assalam-o-Alaikum ${settings.shopNameEn}, I just placed order ${confirmedOrder.reference} for ${formatPkr(
        confirmedOrder.totalPkr
      )}. Name: ${confirmedOrder.customer.name}, Phone: ${confirmedOrder.customer.phone}.`
    );

    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-8 py-10">
        <div className="bg-white border border-[#E5DFD3] rounded-lg p-6 sm:p-10 space-y-6">
          <div className="flex items-start gap-4">
            <CheckCircle2 className="w-8 h-8 text-[#0D7377] shrink-0 mt-1" />
            <div>
              <h1 className="font-display text-3xl font-semibold text-[#0F2744]">
                {t.orderConfirmedTitle}
              </h1>
              <p className="text-sm text-[#475569] mt-1">{t.orderReceiptNote}</p>
            </div>
          </div>

          <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-[#64748B]">{t.orderRefLabel}</p>
              <p className="font-mono-num text-lg font-semibold text-[#0F2744] mt-0.5">
                {confirmedOrder.reference}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Status</p>
              <p className="text-sm font-semibold text-[#0D7377] mt-1">
                {t.orderStatuses[confirmedOrder.status]}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">{t.totalLabel}</p>
              <p className="font-mono-num text-lg font-semibold text-[#0F2744] mt-0.5">
                {formatPkr(confirmedOrder.totalPkr)}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[#0F2744]">Order Summary</h2>
            <div className="divide-y divide-[#F1ECE2] border border-[#E5DFD3] rounded-lg">
              {confirmedOrder.items.map((item, idx) => (
                <div key={idx} className="p-4 flex items-start justify-between gap-4 text-sm">
                  <div>
                    <p className="font-medium text-[#0F2744]">{item.name}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      {item.quantity} {t.unitNames[item.unit]} × {formatPkr(item.unitPricePkr)}
                      {item.stitchingFeePkr > 0
                        ? ` + ${formatPkr(item.stitchingFeePkr)} stitch`
                        : ''}
                    </p>
                    {item.selectedColor && (
                      <p className="text-xs text-[#475569]">Color: {item.selectedColor}</p>
                    )}
                    {item.selectedSize && (
                      <p className="text-xs text-[#475569]">Size: {item.selectedSize}</p>
                    )}
                    {item.measurements?.mode === 'custom_measure' && (
                      <p className="text-xs text-[#0D7377]">
                        Custom measurements saved ({item.measurements.unit}) — staff will confirm before cutting.
                      </p>
                    )}
                  </div>
                  <span className="font-mono-num font-semibold text-[#0F2744]">
                    {formatPkr(item.lineTotalPkr)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#FAF8F4] p-4 rounded-lg border border-[#E5DFD3]">
            <div>
              <p className="text-xs text-[#64748B]">Customer & Delivery</p>
              <p className="font-medium text-[#0F2744] mt-1">{confirmedOrder.customer.name}</p>
              <p className="text-[#475569] font-mono-num text-xs">{confirmedOrder.customer.phone}</p>
              <p className="text-[#475569] mt-1">
                {confirmedOrder.customer.address}, {confirmedOrder.customer.city}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Payment</p>
              <p className="font-medium text-[#0F2744] mt-1">
                {confirmedOrder.payment.method === 'cod'
                  ? t.paymentCod
                  : confirmedOrder.payment.method === 'bank_transfer'
                  ? t.paymentBank
                  : t.paymentWallet}
              </p>
              <p className="text-xs text-[#9A7432] mt-1">
                {confirmedOrder.payment.status === 'awaiting_verification'
                  ? lang === 'ur'
                    ? 'Manual tasdeeq ka muntazir'
                    : 'Awaiting manual payment verification'
                  : lang === 'ur'
                  ? 'Delivery par naqd adaigi'
                  : 'Pay cash upon delivery'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#D8D0C2] bg-white hover:bg-[#FAF8F4] text-[#0F2744] text-sm font-medium rounded-md cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{t.printReceipt}</span>
            </button>
            {waDigits && (
              <a
                href={`https://wa.me/${waDigits}?text=${waMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0D7377] hover:bg-[#0A5C60] text-white text-sm font-medium rounded-md"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.whatsappOrderBtn}</span>
              </a>
            )}
            <button
              type="button"
              onClick={onContinueShopping}
              className="ml-auto px-5 py-2.5 bg-[#0F2744] hover:bg-[#193B66] text-white text-sm font-medium rounded-md cursor-pointer"
            >
              {t.continueShopping}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#0F2744] hover:text-[#0D7377] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t.backToCart}</span>
      </button>

      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F2744]">
          {t.checkoutTitle}
        </h1>
        <p className="text-sm text-[#475569] mt-1">{t.checkoutSub}</p>
      </div>

      {priceChangedAlert && (
        <div
          role="alert"
          className="mb-6 p-4 bg-[#FEF3C7] border border-[#F59E0B]/40 rounded-lg flex items-start gap-3 text-sm text-[#78350F]"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{t.priceChangedNotice}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Column */}
        <div className="lg:col-span-7 bg-white border border-[#E5DFD3] rounded-lg p-6 sm:p-8 space-y-6">
          {/* Delivery vs Pickup */}
          <div>
            <label className="block text-sm font-semibold text-[#0F2744] mb-2">
              {t.deliveryMethodLabel}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onChangeDraft({ ...draft, deliveryMethod: 'delivery' })}
                className={`p-3.5 text-left rounded-md border text-sm font-medium cursor-pointer ${
                  draft.deliveryMethod === 'delivery'
                    ? 'border-[#0D7377] bg-[#0D7377]/8 text-[#0F2744]'
                    : 'border-[#E5DFD3] text-[#475569]'
                }`}
              >
                {t.homeDeliveryOption}
              </button>
              {settings.localPickupEnabled && (
                <button
                  type="button"
                  onClick={() => onChangeDraft({ ...draft, deliveryMethod: 'pickup' })}
                  className={`p-3.5 text-left rounded-md border text-sm font-medium cursor-pointer ${
                    draft.deliveryMethod === 'pickup'
                      ? 'border-[#0D7377] bg-[#0D7377]/8 text-[#0F2744]'
                      : 'border-[#E5DFD3] text-[#475569]'
                  }`}
                >
                  {t.localPickupOption} ({t.freeLabel})
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#0F2744] mb-1">
                {t.fullNameLabel} *
              </label>
              <input
                type="text"
                required
                value={draft.name}
                onChange={(e) => onChangeDraft({ ...draft, name: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D8D0C2] rounded-md bg-[#FAF8F4] focus:bg-white focus:outline-none focus:border-[#0D7377]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0F2744] mb-1">
                {t.mobileLabel} *
              </label>
              <input
                type="tel"
                required
                value={draft.phone}
                onChange={(e) => onChangeDraft({ ...draft, phone: e.target.value })}
                placeholder="0300-1234567"
                className="w-full px-3.5 py-2.5 text-sm border border-[#D8D0C2] rounded-md bg-[#FAF8F4] focus:bg-white font-mono-num focus:outline-none focus:border-[#0D7377]"
              />
              <p className="text-[11px] text-[#64748B] mt-1">{t.mobileHint}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#0F2744] mb-1">
                {t.preferredContactLabel} *
              </label>
              <select
                value={draft.preferredContact}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    preferredContact: e.target.value as CheckoutDraft['preferredContact'],
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-[#D8D0C2] rounded-md bg-[#FAF8F4]"
              >
                <option value="whatsapp">{t.contactWhatsapp}</option>
                <option value="phone">{t.contactPhone}</option>
                <option value="sms">{t.contactSms}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0F2744] mb-1">
                {t.emailOptionalLabel}
              </label>
              <input
                type="email"
                value={draft.email}
                onChange={(e) => onChangeDraft({ ...draft, email: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D8D0C2] rounded-md bg-[#FAF8F4] focus:bg-white"
              />
            </div>
          </div>

          {draft.deliveryMethod === 'delivery' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#0F2744] mb-1">
                  {t.cityLabel} *
                </label>
                <select
                  value={draft.city}
                  onChange={(e) => onChangeDraft({ ...draft, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D8D0C2] rounded-md bg-[#FAF8F4]"
                >
                  {settings.cityDeliveryFees.map((c) => (
                    <option key={c.city} value={c.city}>
                      {c.city} ({formatPkr(c.feePkr)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0F2744] mb-1">
                  {t.fullAddressLabel} *
                </label>
                <textarea
                  rows={2}
                  required
                  value={draft.address}
                  onChange={(e) => onChangeDraft({ ...draft, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D8D0C2] rounded-md bg-[#FAF8F4] focus:bg-white"
                />
              </div>
            </div>
          ) : (
            <div className="p-4 bg-[#FAF8F4] border border-[#E5DFD3] rounded-md text-sm">
              <p className="font-medium text-[#0F2744]">{t.shopAddressLabel}</p>
              <p className="text-[#475569] mt-0.5">
                {lang === 'ur' ? settings.addressUr : settings.addressEn}
              </p>
              <p className="text-xs text-[#64748B] mt-1">
                {lang === 'ur' ? settings.openingHoursUr : settings.openingHoursEn}
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#0F2744] mb-1">
              {t.orderNotesLabel}
            </label>
            <textarea
              rows={2}
              value={draft.notes}
              onChange={(e) => onChangeDraft({ ...draft, notes: e.target.value })}
              placeholder={t.orderNotesPlaceholder}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D8D0C2] rounded-md bg-[#FAF8F4] focus:bg-white"
            />
          </div>

          {/* Payment Methods */}
          <div className="pt-4 border-t border-[#E5DFD3] space-y-3">
            <h2 className="text-sm font-semibold text-[#0F2744]">{t.paymentMethodHeading}</h2>
            <div className="space-y-2.5">
              {settings.paymentMethods.codEnabled && (
                <label className="flex items-start gap-3 p-3.5 border border-[#E5DFD3] rounded-md cursor-pointer hover:border-[#0D7377]">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={draft.paymentMethod === 'cod'}
                    onChange={() => onChangeDraft({ ...draft, paymentMethod: 'cod' })}
                    className="mt-1 accent-[#0D7377]"
                  />
                  <div className="text-sm">
                    <p className="font-medium text-[#0F2744]">{t.paymentCod}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">{t.paymentCodDesc}</p>
                  </div>
                </label>
              )}

              {settings.paymentMethods.bankEnabled && (
                <label className="flex items-start gap-3 p-3.5 border border-[#E5DFD3] rounded-md cursor-pointer hover:border-[#0D7377]">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={draft.paymentMethod === 'bank_transfer'}
                    onChange={() => onChangeDraft({ ...draft, paymentMethod: 'bank_transfer' })}
                    className="mt-1 accent-[#0D7377]"
                  />
                  <div className="text-sm">
                    <p className="font-medium text-[#0F2744]">{t.paymentBank}</p>
                    <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                      {lang === 'ur'
                        ? settings.paymentMethods.bankDetailsUr
                        : settings.paymentMethods.bankDetailsEn}
                    </p>
                  </div>
                </label>
              )}

              {settings.paymentMethods.walletEnabled && (
                <label className="flex items-start gap-3 p-3.5 border border-[#E5DFD3] rounded-md cursor-pointer hover:border-[#0D7377]">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={draft.paymentMethod === 'mobile_wallet'}
                    onChange={() => onChangeDraft({ ...draft, paymentMethod: 'mobile_wallet' })}
                    className="mt-1 accent-[#0D7377]"
                  />
                  <div className="text-sm">
                    <p className="font-medium text-[#0F2744]">{t.paymentWallet}</p>
                    <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                      {lang === 'ur'
                        ? settings.paymentMethods.walletDetailsUr
                        : settings.paymentMethods.walletDetailsEn}
                    </p>
                  </div>
                </label>
              )}
            </div>

            {draft.paymentMethod !== 'cod' && (
              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-xs font-medium text-[#0F2744] mb-1">
                    {t.paymentRefNoteLabel}
                  </label>
                  <input
                    type="text"
                    value={draft.paymentReferenceNote}
                    onChange={(e) =>
                      onChangeDraft({ ...draft, paymentReferenceNote: e.target.value })
                    }
                    placeholder={t.paymentRefPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D8D0C2] rounded-md bg-[#FAF8F4]"
                  />
                </div>
                <p className="text-xs text-[#9A7432] bg-[#FAF8F4] border border-[#E5DFD3] p-3 rounded">
                  {t.paymentVerificationDisclaimer}
                </p>
              </div>
            )}
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="text-sm font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 rounded-md"
            >
              {errorMsg}
            </p>
          )}
        </div>

        {/* Summary Column */}
        <div className="lg:col-span-5 bg-white border border-[#E5DFD3] rounded-lg p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl font-semibold text-[#0F2744]">
            Order Summary
          </h2>

          {quoteLoading ? (
            <p className="text-sm text-[#64748B]">Verifying latest PKR prices & stock...</p>
          ) : !quote || quote.items.length === 0 ? (
            <p className="text-sm text-[#991B1B]">{t.cartEmptyTitle}</p>
          ) : (
            <>
              {quote.warnings.length > 0 && (
                <div className="p-3 bg-[#FEF3C7] border border-[#F59E0B]/40 rounded text-xs text-[#78350F] space-y-1">
                  {(lang === 'ur' ? quote.warningsUr : quote.warnings).map((w, i) => (
                    <p key={i}>{w}</p>
                  ))}
                </div>
              )}

              <div className="divide-y divide-[#F1ECE2]">
                {quote.items.map((item, idx) => (
                  <div key={idx} className="py-3 flex justify-between gap-3 text-sm">
                    <div>
                      <p className="font-medium text-[#0F2744]">{item.name}</p>
                      <p className="text-xs text-[#64748B]">
                        {item.quantity} {t.unitNames[item.unit]} × {formatPkr(item.unitPricePkr)}
                        {item.stitchingFeePkr > 0
                          ? ` + ${formatPkr(item.stitchingFeePkr)} stitch`
                          : ''}
                      </p>
                    </div>
                    <span className="font-mono-num font-semibold text-[#0F2744] shrink-0">
                      {formatPkr(item.lineTotalPkr)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#E5DFD3] space-y-2 text-sm">
                <div className="flex justify-between text-[#475569]">
                  <span>{t.subtotalLabel}</span>
                  <span className="font-mono-num text-[#0F2744]">
                    {formatPkr(quote.subtotalPkr)}
                  </span>
                </div>
                <div className="flex justify-between text-[#475569]">
                  <span>{t.deliveryEstimateLabel}</span>
                  <span className="font-mono-num text-[#0F2744]">
                    {quote.deliveryFeePkr === 0 ? t.freeLabel : formatPkr(quote.deliveryFeePkr)}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-semibold text-[#0F2744] pt-2 border-t border-[#F1ECE2]">
                  <span>{t.totalLabel}</span>
                  <span className="font-mono-num">{formatPkr(quote.totalPkr)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || quote.items.length === 0}
                className="w-full py-3.5 px-6 bg-[#0D7377] hover:bg-[#0A5C60] disabled:opacity-50 text-white font-medium rounded-md transition-colors cursor-pointer"
              >
                {submitting ? t.placingOrder : `${t.placeOrderBtn} · ${formatPkr(quote.totalPkr)}`}
              </button>

              <div className="flex items-center gap-2 text-xs text-[#64748B] pt-1">
                <ShieldCheck className="w-4 h-4 text-[#0D7377] shrink-0" />
                <span>
                  {lang === 'ur'
                    ? 'Aap ke naap aur rabtay ki maloomat mehfooz rakhi jati hain.'
                    : 'Your contact details and measurements are kept strictly private.'}
                </span>
              </div>
            </>
          )}
        </div>
      </form>
    </section>
  );
}
