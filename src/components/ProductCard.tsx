import { Scissors } from 'lucide-react';
import { useState } from 'react';
import { COPY } from '../i18n';
import type { Category, Language, Product } from '../types';
import { formatPkr, getEffectivePrice, getStockLevel } from '../utils/format';

interface ProductCardProps {
  product: Product;
  category?: Category;
  lang: Language;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, category, lang, onSelect }: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const t = COPY[lang];
  const { price, isOnSale, originalPrice } = getEffectivePrice(product);
  const stockLevel = getStockLevel(product);
  const categoryName = category
    ? lang === 'ur'
      ? category.nameUr
      : category.nameEn
    : '';
  const unitName = t.unitNames[product.unit] || product.unit;
  const desc = lang === 'ur' && product.descriptionUr ? product.descriptionUr : product.descriptionEn;

  const stockLabel =
    stockLevel === 'out'
      ? t.outOfStock
      : stockLevel === 'low'
      ? t.lowStock
      : t.inStock;

  const stockClass =
    stockLevel === 'out'
      ? 'text-[#991B1B]'
      : stockLevel === 'low'
      ? 'text-[#9A7432]'
      : 'text-[#0D7377]';

  return (
    <article className="group bg-white border border-[#E5DFD3] rounded-lg overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="text-left flex flex-col flex-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D7377]"
      >
        <div className="relative aspect-[4/3] w-full bg-[#F3EFE7] overflow-hidden">
          {!imgError && product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F3EFE7] to-[#E8E0D2] text-[#0F2744]">
              <Scissors className="w-8 h-8 mb-2 text-[#9A7432]" />
              <span className="font-display text-lg font-semibold">{product.name}</span>
              <span className="text-xs text-[#64748B] mt-1">{product.material}</span>
            </div>
          )}
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div>
            {/* Clean unboxed metadata with typographic separator */}
            <div className="flex items-center flex-wrap gap-1.5 text-xs text-[#64748B] mb-1.5">
              <span className="truncate max-w-[180px]">{categoryName || product.material}</span>
              <span aria-hidden="true">·</span>
              <span>{t.unitNames[product.unit]}</span>
              {isOnSale && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#9A7432]">{t.saleLabel}</span>
                </>
              )}
            </div>

            <h3 className="font-sans text-base font-semibold text-[#0F2744] leading-snug group-hover:text-[#0D7377] transition-colors">
              {product.name}
            </h3>

            <p className="text-sm text-[#475569] mt-1.5 line-clamp-2 leading-relaxed">
              {desc}
            </p>
          </div>

          <div className="pt-3 border-t border-[#F1ECE2] flex items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-mono-num text-base font-semibold text-[#0F2744]">
                {formatPkr(price)}
              </span>
              <span className="text-xs text-[#64748B]">/ {unitName}</span>
              {isOnSale && (
                <span className="font-mono-num text-xs text-[#94A3B8] line-through">
                  {formatPkr(originalPrice)}
                </span>
              )}
            </div>
            <span className={`text-xs font-medium whitespace-nowrap shrink-0 ${stockClass}`}>
              {stockLabel}
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}
