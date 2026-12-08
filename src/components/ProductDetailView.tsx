import {
  ArrowLeft,
  Check,
  HelpCircle,
  Minus,
  Plus,
  Ruler,
  Scissors,
  Upload,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { COPY } from '../i18n';
import type {
  CartItem,
  Category,
  GarmentKind,
  Language,
  MeasurementPayload,
  Product,
} from '../types';
import {
  formatPkr,
  GARMENT_MEASUREMENT_FIELDS,
  GARMENT_OPTIONS,
  getEffectivePrice,
  getStockLevel,
} from '../utils/format';

interface ProductDetailViewProps {
  product: Product;
  category?: Category;
  lang: Language;
  onBack: () => void;
  onAddToCart: (item: CartItem) => void;
}

export function ProductDetailView({
  product,
  category,
  lang,
  onBack,
  onAddToCart,
}: ProductDetailViewProps) {
  const t = COPY[lang];
  const { price, isOnSale, originalPrice } = getEffectivePrice(product);
  const stockLevel = getStockLevel(product);
  const unitName = t.unitNames[product.unit] || product.unit;

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || '');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || '');
  const [quantity, setQuantity] = useState<number>(product.minQty || 1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Stitching & measurement state (for product.type === 'stitching')
  const defaultGarment: GarmentKind = product.garmentKind || 'shalwar_kameez_men';
  const [garmentKind, setGarmentKind] = useState<GarmentKind>(defaultGarment);
  const garmentSpec = useMemo(
    () => GARMENT_OPTIONS.find((g) => g.kind === garmentKind) || GARMENT_OPTIONS[0],
    [garmentKind]
  );

  const [stitchMode, setStitchMode] = useState<'standard_size' | 'custom_measure'>('custom_measure');
  const [collarOrNeckline, setCollarOrNeckline] = useState(garmentSpec.collarsEn[0]);
  const [sleeveStyle, setSleeveStyle] = useState(garmentSpec.sleevesEn[0]);
  const [trouserStyle, setTrouserStyle] = useState(garmentSpec.trousersEn[0]);
  const [finishing, setFinishing] = useState(garmentSpec.finishingEn[0]);
  const [measureUnit, setMeasureUnit] = useState<'inches' | 'cm'>('inches');
  const [measureValues, setMeasureValues] = useState<Record<string, string>>({});
  const [measureNotes, setMeasureNotes] = useState('');
  const [confirmedAccurate, setConfirmedAccurate] = useState(false);
  const [measureError, setMeasureError] = useState('');
  const [referencePhotoDataUrl, setReferencePhotoDataUrl] = useState<string | undefined>(undefined);

  // Inline "Ask a question" state without leaving product page
  const [askOpen, setAskOpen] = useState(false);
  const [qName, setQName] = useState('');
  const [qPhone, setQPhone] = useState('');
  const [qText, setQText] = useState('');
  const [qSending, setQSending] = useState(false);
  const [qError, setQError] = useState('');
  const [qSent, setQSent] = useState(false);

  const measurementFields = GARMENT_MEASUREMENT_FIELDS[garmentKind];
  const stitchingFee = product.type === 'stitching' ? Number(product.stitchingFeePkr || 0) : 0;
  const lineTotal = Math.round((price + stitchingFee) * quantity);

  const handleGarmentChange = (nextKind: GarmentKind) => {
    setGarmentKind(nextKind);
    const spec = GARMENT_OPTIONS.find((g) => g.kind === nextKind) || GARMENT_OPTIONS[0];
    setCollarOrNeckline(spec.collarsEn[0]);
    setSleeveStyle(spec.sleevesEn[0]);
    setTrouserStyle(spec.trousersEn[0]);
    setFinishing(spec.finishingEn[0]);
    setMeasureError('');
  };

  const adjustQty = (delta: number) => {
    const next = Number((quantity + delta * product.qtyStep).toFixed(2));
    if (next < product.minQty) return;
    if (next > product.stock) return;
    setQuantity(next);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_200_000) {
      setMeasureError('Please choose a reference photo under 1.2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReferencePhotoDataUrl(reader.result);
        setMeasureError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = () => {
    if (stockLevel === 'out') return;

    let measurements: MeasurementPayload | undefined = undefined;
    if (product.type === 'stitching') {
      if (stitchMode === 'custom_measure') {
        const hasAnyValue = measurementFields.some((f) => (measureValues[f.key] || '').trim() !== '');
        if (!hasAnyValue) {
          setMeasureError(
            lang === 'ur'
              ? 'Kam az kam bunyadi naap (jaise Lambai aur Chhati) darj karein.'
              : 'Please enter your measurements for the selected garment.'
          );
          return;
        }
        if (!confirmedAccurate) {
          setMeasureError(t.confirmMeasurementsError);
          return;
        }
      }
      measurements = {
        mode: stitchMode,
        standardSize: stitchMode === 'standard_size' ? selectedSize || product.sizes[0] || 'M' : undefined,
        unit: measureUnit,
        values: stitchMode === 'custom_measure' ? measureValues : {},
        notes: measureNotes.trim() || undefined,
        confirmedAccurate: stitchMode === 'standard_size' ? true : confirmedAccurate,
        referencePhotoDataUrl,
      };
    }

    setMeasureError('');
    onAddToCart({
      cartItemId: `${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: product.id,
      quantity,
      selectedColor: selectedColor || undefined,
      selectedSize:
        product.type === 'readymade'
          ? selectedSize || product.sizes[0]
          : product.type === 'stitching' && stitchMode === 'standard_size'
          ? selectedSize || product.sizes[0]
          : undefined,
      garmentKind: product.type === 'stitching' ? garmentKind : undefined,
      styleOptions:
        product.type === 'stitching'
          ? { collarOrNeckline, sleeveStyle, trouserStyle, finishing }
          : undefined,
      measurements,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleAskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setQError('');
    setQSending(true);
    try {
      const res = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          customerName: qName,
          phone: qPhone,
          question: qText,
        }),
      });
      const data = await res.json();
      if (!res.ok && res.status < 500) {
        setQError(data.error || 'Could not send question.');
      } else {
        setQSent(true);
        setQText('');
      }
    } catch {
      try {
        const raw = localStorage.getItem('madina_local_questions');
        const list = raw ? JSON.parse(raw) : [];
        list.unshift({
          productId: product.id,
          productName: product.name,
          customerName: qName,
          phone: qPhone,
          question: qText,
          createdAt: new Date().toISOString(),
        });
        localStorage.setItem('madina_local_questions', JSON.stringify(list));
      } catch {
        // ignore storage errors
      }
      setQSent(true);
      setQText('');
    } finally {
      setQSending(false);
    }
  };

  const desc = lang === 'ur' && product.descriptionUr ? product.descriptionUr : product.descriptionEn;
  const care = lang === 'ur' && product.careNotesUr ? product.careNotesUr : product.careNotesEn;
  const lead = lang === 'ur' && product.leadTimeUr ? product.leadTimeUr : product.leadTimeEn;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#0F2744] hover:text-[#0D7377] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t.backToCatalogue}</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Sticky Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
          <div className="aspect-[4/3] w-full bg-[#F3EFE7] border border-[#E5DFD3] rounded-lg overflow-hidden">
            {!imgError && product.images[activeImgIdx] ? (
              <img
                src={product.images[activeImgIdx]}
                alt={product.name}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-[#0F2744]">
                <Scissors className="w-10 h-10 mb-3 text-[#9A7432]" />
                <p className="font-display text-2xl font-semibold">{product.name}</p>
              </div>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveImgIdx(idx);
                    setImgError(false);
                  }}
                  className={`w-20 h-16 rounded border overflow-hidden shrink-0 cursor-pointer ${
                    activeImgIdx === idx ? 'border-[#0D7377] ring-2 ring-[#0D7377]/30' : 'border-[#E5DFD3]'
                  }`}
                >
                  <img
                    src={src}
                    alt={`${product.name} view ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Product Details & Care Table */}
          <div className="bg-white border border-[#E5DFD3] rounded-lg p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-[#64748B]">{t.materialLabel}</p>
                <p className="font-medium text-[#0F2744] mt-0.5">{product.material}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">{t.leadTimeLabel}</p>
                <p className="font-medium text-[#0F2744] mt-0.5">{lead}</p>
              </div>
            </div>
            {care && (
              <div className="pt-3 border-t border-[#F1ECE2]">
                <p className="text-xs text-[#64748B]">{t.careNotesLabel}</p>
                <p className="text-sm text-[#475569] mt-0.5 leading-relaxed">{care}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white border border-[#E5DFD3] rounded-lg p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center flex-wrap gap-2 text-xs text-[#64748B] mb-2">
                <span>
                  {category ? (lang === 'ur' ? category.nameUr : category.nameEn) : product.type}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">{product.sku}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    stockLevel === 'out'
                      ? 'text-[#991B1B] font-semibold'
                      : stockLevel === 'low'
                      ? 'text-[#9A7432] font-semibold'
                      : 'text-[#0D7377] font-semibold'
                  }
                >
                  {stockLevel === 'out'
                    ? t.outOfStock
                    : stockLevel === 'low'
                    ? `${t.lowStock} (${product.stock} ${unitName})`
                    : t.inStock}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F2744] leading-tight text-balance">
                {product.name}
              </h1>

              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <span className="font-mono-num text-2xl font-semibold text-[#0F2744]">
                  {formatPkr(price)}
                </span>
                <span className="text-sm text-[#475569]">/ {unitName}</span>
                {isOnSale && (
                  <span className="font-mono-num text-sm text-[#94A3B8] line-through">
                    {formatPkr(originalPrice)}
                  </span>
                )}
              </div>

              {/* Separate stitching fee disclosure */}
              {product.type === 'stitching' && (
                <div className="mt-3 p-3 bg-[#FAF8F4] border border-[#E5DFD3] rounded-md text-sm space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[#475569]">{t.fabricPriceLabel}</span>
                    <span className="font-mono-num font-medium text-[#0F2744]">{formatPkr(price)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#475569]">{t.stitchingFeeLabel}</span>
                    <span className="font-mono-num font-medium text-[#0D7377]">
                      + {formatPkr(stitchingFee)}
                    </span>
                  </div>
                </div>
              )}

              <p className="mt-4 text-sm sm:text-base text-[#475569] leading-relaxed">
                {desc}
              </p>
            </div>

            {/* Color Selector */}
            {product.colors.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-[#0F2744] mb-2">
                  {t.selectColor}: <span className="text-[#0D7377]">{selectedColor}</span>
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {product.colors.map((c) => {
                    const active = selectedColor === c.name;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0D7377] bg-[#0D7377]/5 text-[#0F2744]'
                            : 'border-[#E5DFD3] text-[#475569] hover:border-[#0F2744]/40'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: c.hex }}
                          aria-hidden="true"
                        />
                        <span>{c.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Ready-Made Size Selector */}
            {product.type === 'readymade' && product.sizes.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-[#0F2744] mb-2">
                  {t.selectSize}
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`min-w-[48px] px-3 py-2 rounded-md border text-sm font-medium transition-colors cursor-pointer ${
                        selectedSize === sz
                          ? 'bg-[#0F2744] text-white border-[#0F2744]'
                          : 'bg-white text-[#0F2744] border-[#E5DFD3] hover:border-[#0F2744]'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Custom Stitching Options & Guided Measurement Form */}
            {product.type === 'stitching' && (
              <div className="space-y-5 pt-4 border-t border-[#E5DFD3]">
                {/* Garment Type */}
                <div>
                  <label className="block text-sm font-medium text-[#0F2744] mb-2">
                    {t.garmentTypeLabel}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {GARMENT_OPTIONS.map((opt) => (
                      <button
                        key={opt.kind}
                        type="button"
                        onClick={() => handleGarmentChange(opt.kind)}
                        className={`px-3 py-2.5 text-left rounded-md border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                          garmentKind === opt.kind
                            ? 'border-[#0D7377] bg-[#0D7377]/8 text-[#0F2744]'
                            : 'border-[#E5DFD3] text-[#475569] hover:border-[#0F2744]/40'
                        }`}
                      >
                        {lang === 'ur' ? opt.labelUr : opt.labelEn}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Style Preferences */}
                <div>
                  <p className="text-sm font-medium text-[#0F2744] mb-2.5">
                    {t.styleOptionsHeading}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-[#64748B] mb-1">
                        {t.collarOrNeckline}
                      </label>
                      <select
                        value={collarOrNeckline}
                        onChange={(e) => setCollarOrNeckline(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#D8D0C2] rounded-md text-[#0F2744]"
                      >
                        {garmentSpec.collarsEn.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#64748B] mb-1">
                        {t.sleeveStyle}
                      </label>
                      <select
                        value={sleeveStyle}
                        onChange={(e) => setSleeveStyle(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#D8D0C2] rounded-md text-[#0F2744]"
                      >
                        {garmentSpec.sleevesEn.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#64748B] mb-1">
                        {t.trouserStyle}
                      </label>
                      <select
                        value={trouserStyle}
                        onChange={(e) => setTrouserStyle(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#D8D0C2] rounded-md text-[#0F2744]"
                      >
                        {garmentSpec.trousersEn.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#64748B] mb-1">
                        {t.finishingStyle}
                      </label>
                      <select
                        value={finishing}
                        onChange={(e) => setFinishing(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#D8D0C2] rounded-md text-[#0F2744]"
                      >
                        {garmentSpec.finishingEn.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Standard Size vs Custom Measurements */}
                <div>
                  <label className="block text-sm font-medium text-[#0F2744] mb-2">
                    {t.stitchingModeLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-[#F3EFE7] rounded-md">
                    <button
                      type="button"
                      onClick={() => {
                        setStitchMode('custom_measure');
                        setMeasureError('');
                      }}
                      className={`py-2 px-3 rounded text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                        stitchMode === 'custom_measure'
                          ? 'bg-white text-[#0F2744] shadow-sm'
                          : 'text-[#475569] hover:text-[#0F2744]'
                      }`}
                    >
                      {t.modeCustomMeasure}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStitchMode('standard_size');
                        setMeasureError('');
                      }}
                      className={`py-2 px-3 rounded text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                        stitchMode === 'standard_size'
                          ? 'bg-white text-[#0F2744] shadow-sm'
                          : 'text-[#475569] hover:text-[#0F2744]'
                      }`}
                    >
                      {t.modeStandardSize}
                    </button>
                  </div>
                </div>

                {stitchMode === 'standard_size' ? (
                  <div>
                    <label className="block text-sm font-medium text-[#0F2744] mb-2">
                      {t.selectSize}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {(product.sizes.length > 0 ? product.sizes : ['S', 'M', 'L', 'XL']).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          className={`px-3.5 py-2 rounded-md border text-sm font-medium cursor-pointer ${
                            selectedSize === sz
                              ? 'bg-[#0F2744] text-white border-[#0F2744]'
                              : 'bg-white text-[#0F2744] border-[#E5DFD3]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#0F2744]">
                        <Ruler className="w-4 h-4 text-[#0D7377]" />
                        <span>{t.measurementsHeading}</span>
                      </div>
                      <div className="flex items-center gap-1 bg-white border border-[#E5DFD3] rounded p-0.5">
                        <button
                          type="button"
                          onClick={() => setMeasureUnit('inches')}
                          className={`px-2.5 py-1 text-xs rounded-sm font-medium cursor-pointer ${
                            measureUnit === 'inches'
                              ? 'bg-[#0F2744] text-white'
                              : 'text-[#475569]'
                          }`}
                        >
                          {t.inches}
                        </button>
                        <button
                          type="button"
                          onClick={() => setMeasureUnit('cm')}
                          className={`px-2.5 py-1 text-xs rounded-sm font-medium cursor-pointer ${
                            measureUnit === 'cm'
                              ? 'bg-[#0F2744] text-white'
                              : 'text-[#475569]'
                          }`}
                        >
                          {t.cm}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-[#475569]">{t.measurementsNote}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {measurementFields.map((field) => (
                        <div key={field.key}>
                          <label className="block text-xs font-medium text-[#0F2744] mb-1">
                            {lang === 'ur' ? field.labelUr : field.labelEn} ({measureUnit})
                          </label>
                          <input
                            type="text"
                            inputMode="decimal"
                            value={measureValues[field.key] || ''}
                            onChange={(e) =>
                              setMeasureValues((prev) => ({
                                ...prev,
                                [field.key]: e.target.value,
                              }))
                            }
                            placeholder={
                              measureUnit === 'inches' ? field.placeholderIn : field.placeholderCm
                            }
                            className="w-full px-3 py-2 text-sm bg-white border border-[#D8D0C2] rounded-md font-mono-num focus:outline-none focus:border-[#0D7377]"
                          />
                          <p className="text-[11px] text-[#64748B] mt-1 leading-snug">
                            {lang === 'ur' ? field.guideUr : field.guideEn}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#0F2744] mb-1">
                        {t.tailoringNotesLabel}
                      </label>
                      <textarea
                        rows={2}
                        value={measureNotes}
                        onChange={(e) => setMeasureNotes(e.target.value)}
                        placeholder={t.tailoringNotesPlaceholder}
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D8D0C2] rounded-md focus:outline-none focus:border-[#0D7377]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#0F2744] mb-1">
                        {t.referencePhotoLabel}
                      </label>
                      <label className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-[#D8D0C2] rounded-md text-xs font-medium text-[#0F2744] hover:border-[#0D7377] cursor-pointer">
                        <Upload className="w-3.5 h-3.5 text-[#0D7377]" />
                        <span>{referencePhotoDataUrl ? 'Change Photo' : t.referencePhotoHint}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="sr-only"
                        />
                      </label>
                      {referencePhotoDataUrl && (
                        <div className="mt-2 flex items-center gap-3">
                          <img
                            src={referencePhotoDataUrl}
                            alt="Tailoring reference"
                            className="w-16 h-16 object-cover rounded border border-[#E5DFD3]"
                          />
                          <button
                            type="button"
                            onClick={() => setReferencePhotoDataUrl(undefined)}
                            className="text-xs text-[#991B1B] underline cursor-pointer"
                          >
                            {t.removeItem}
                          </button>
                        </div>
                      )}
                    </div>

                    <label className="flex items-start gap-2.5 text-xs text-[#0F2744] cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={confirmedAccurate}
                        onChange={(e) => {
                          setConfirmedAccurate(e.target.checked);
                          if (e.target.checked) setMeasureError('');
                        }}
                        className="mt-0.5 w-4 h-4 accent-[#0D7377] shrink-0"
                      />
                      <span className="leading-relaxed">{t.confirmMeasurementsLabel}</span>
                    </label>
                  </div>
                )}

                {measureError && (
                  <p role="alert" className="text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded">
                    {measureError}
                  </p>
                )}
              </div>
            )}

            {/* Quantity Stepper & Add to Bag CTA */}
            <div className="pt-4 border-t border-[#E5DFD3] space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#0F2744]">
                    {t.quantityLabel} ({unitName})
                  </label>
                  <p className="text-xs text-[#64748B]">
                    {t.minQtyHint}: {product.minQty} {unitName} · +{product.qtyStep}
                  </p>
                </div>

                <div className="inline-flex items-center border border-[#D8D0C2] rounded-md bg-[#FAF8F4]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => adjustQty(-1)}
                    disabled={quantity <= product.minQty || stockLevel === 'out'}
                    className="p-2.5 text-[#0F2744] disabled:opacity-35 hover:bg-[#EFE9DD] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 font-mono-num text-sm font-semibold text-[#0F2744] min-w-[60px] text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => adjustQty(1)}
                    disabled={quantity >= product.stock || stockLevel === 'out'}
                    className="p-2.5 text-[#0F2744] disabled:opacity-35 hover:bg-[#EFE9DD] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={stockLevel === 'out'}
                onClick={handleAdd}
                className={`w-full py-3.5 px-6 rounded-md font-medium text-sm sm:text-base transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                  stockLevel === 'out'
                    ? 'bg-[#E2E8F0] text-[#64748B] cursor-not-allowed'
                    : addedFeedback
                    ? 'bg-[#0F2744] text-white'
                    : 'bg-[#0D7377] hover:bg-[#0A5C60] text-white'
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{t.addedToCart}</span>
                  </>
                ) : stockLevel === 'out' ? (
                  <span>{t.unavailableBtn}</span>
                ) : (
                  <span>
                    {t.addToCart} — <span className="font-mono-num">{formatPkr(lineTotal)}</span>
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Ask a Question About This Item (No Leaving Product Page) */}
          <div className="bg-white border border-[#E5DFD3] rounded-lg p-5">
            <button
              type="button"
              onClick={() => setAskOpen((prev) => !prev)}
              className="w-full flex items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <HelpCircle className="w-4 h-4 text-[#0D7377] shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-[#0F2744]">{t.askQuestionTitle}</p>
                  <p className="text-xs text-[#64748B]">{t.askQuestionSub}</p>
                </div>
              </div>
              <span className="text-xs font-medium text-[#0D7377]">
                {askOpen ? 'Close' : 'Ask'}
              </span>
            </button>

            {askOpen && (
              <form onSubmit={handleAskSubmit} className="mt-4 pt-4 border-t border-[#F1ECE2] space-y-3">
                {qSent ? (
                  <p className="text-sm text-[#0D7377] font-medium bg-[#0D7377]/8 p-3 rounded">
                    {t.questionSent}
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={qName}
                        onChange={(e) => setQName(e.target.value)}
                        placeholder={t.yourName}
                        className="px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                      />
                      <input
                        type="tel"
                        required
                        value={qPhone}
                        onChange={(e) => setQPhone(e.target.value)}
                        placeholder={t.yourPhone}
                        className="px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                      />
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={qText}
                      onChange={(e) => setQText(e.target.value)}
                      placeholder={t.yourQuestion}
                      className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                    />
                    {qError && <p className="text-xs text-[#991B1B]">{qError}</p>}
                    <button
                      type="submit"
                      disabled={qSending}
                      className="px-4 py-2 bg-[#0F2744] hover:bg-[#193B66] text-white text-xs font-medium rounded-md cursor-pointer"
                    >
                      {qSending ? '...' : t.sendQuestion}
                    </button>
                  </>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
