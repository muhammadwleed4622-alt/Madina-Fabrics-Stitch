import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { COPY } from '../i18n';
import type { CartItem, Language, Product, ShopSettings } from '../types';
import { formatPkr, getEffectivePrice } from '../utils/format';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  items: CartItem[];
  products: Product[];
  settings: ShopSettings | null;
  onUpdateQty: (cartItemId: string, nextQty: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onProceedCheckout: () => void;
  onBrowseCatalogue: () => void;
}

export function CartDrawer({
  open,
  onClose,
  lang,
  items,
  products,
  settings,
  onUpdateQty,
  onRemoveItem,
  onProceedCheckout,
  onBrowseCatalogue,
}: CartDrawerProps) {
  if (!open) return null;
  const t = COPY[lang];

  let subtotal = 0;
  const enriched = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const { price } = getEffectivePrice(product);
      const stitchFee = product.type === 'stitching' ? Number(product.stitchingFeePkr || 0) : 0;
      const lineTotal = Math.round((price + stitchFee) * item.quantity);
      subtotal += lineTotal;
      return { item, product, price, stitchFee, lineTotal };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const freeThreshold = settings?.freeDeliveryThresholdPkr ?? 8000;
  const defaultFee = settings?.defaultDeliveryFeePkr ?? 350;
  const estimatedDelivery = subtotal === 0 || subtotal >= freeThreshold ? 0 : defaultFee;
  const estimatedTotal = subtotal + estimatedDelivery;

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print">
      <div
        className="fixed inset-0 bg-[#0F2744]/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label={t.cartTitle}
        className="relative w-full max-w-md bg-[#FAF8F4] h-full shadow-2xl border-l border-[#E5DFD3] flex flex-col z-10"
      >
        <div className="px-6 py-4 bg-white border-b border-[#E5DFD3] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#0D7377]" />
            <h2 className="font-display text-xl font-semibold text-[#0F2744]">
              {t.cartTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="p-2 text-[#475569] hover:text-[#0F2744] rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {enriched.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <ShoppingBag className="w-10 h-10 mx-auto text-[#B8924A]" />
              <div>
                <p className="font-display text-xl font-semibold text-[#0F2744]">
                  {t.cartEmptyTitle}
                </p>
                <p className="text-sm text-[#475569] mt-1 max-w-xs mx-auto">
                  {t.cartEmptyBody}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseCatalogue();
                }}
                className="px-5 py-2.5 bg-[#0D7377] hover:bg-[#0A5C60] text-white text-sm font-medium rounded-md cursor-pointer"
              >
                {t.browseFabrics}
              </button>
            </div>
          ) : (
            enriched.map(({ item, product, price, stitchFee, lineTotal }) => {
              const unitName = t.unitNames[product.unit] || product.unit;
              const isOut = product.stock <= 0;
              return (
                <div
                  key={item.cartItemId}
                  className="bg-white border border-[#E5DFD3] rounded-lg p-4 space-y-3"
                >
                  <div className="flex gap-3.5">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded object-cover bg-[#F3EFE7] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-[#0F2744] leading-snug">
                        {product.name}
                      </h3>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {formatPkr(price)} / {unitName}
                        {stitchFee > 0 ? ` + ${formatPkr(stitchFee)} stitch` : ''}
                      </p>
                      <div className="text-xs text-[#475569] mt-1 space-y-0.5">
                        {item.selectedColor && <p>Color: {item.selectedColor}</p>}
                        {item.selectedSize && <p>Size: {item.selectedSize}</p>}
                        {item.measurements?.mode === 'custom_measure' && (
                          <p className="text-[#0D7377] font-medium">
                            Custom measurements ({item.measurements.unit})
                          </p>
                        )}
                        {isOut && (
                          <p className="text-[#991B1B] font-semibold">{t.outOfStock}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F1ECE2]">
                    <div className="inline-flex items-center border border-[#D8D0C2] rounded bg-[#FAF8F4]">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          onUpdateQty(
                            item.cartItemId,
                            Number((item.quantity - product.qtyStep).toFixed(2))
                          )
                        }
                        disabled={item.quantity <= product.minQty}
                        className="p-1.5 text-[#0F2744] disabled:opacity-35 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 font-mono-num text-xs font-semibold text-[#0F2744]">
                        {item.quantity} {unitName}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() =>
                          onUpdateQty(
                            item.cartItemId,
                            Number((item.quantity + product.qtyStep).toFixed(2))
                          )
                        }
                        disabled={item.quantity >= product.stock}
                        className="p-1.5 text-[#0F2744] disabled:opacity-35 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono-num text-sm font-semibold text-[#0F2744]">
                        {formatPkr(lineTotal)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.cartItemId)}
                        aria-label={t.removeItem}
                        className="p-1.5 text-[#64748B] hover:text-[#991B1B] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {enriched.length > 0 && (
          <div className="px-6 py-5 bg-white border-t border-[#E5DFD3] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#475569]">
                <span>{t.subtotalLabel}</span>
                <span className="font-mono-num font-medium text-[#0F2744]">
                  {formatPkr(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#475569]">
                <span>{t.deliveryEstimateLabel}</span>
                <span className="font-mono-num font-medium text-[#0F2744]">
                  {estimatedDelivery === 0 ? t.freeLabel : formatPkr(estimatedDelivery)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#0F2744] pt-2 border-t border-[#F1ECE2]">
                <span>{t.totalLabel}</span>
                <span className="font-mono-num">{formatPkr(estimatedTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onProceedCheckout();
              }}
              className="w-full py-3 px-5 bg-[#0D7377] hover:bg-[#0A5C60] text-white font-medium text-sm rounded-md transition-colors cursor-pointer"
            >
              {t.proceedToCheckout}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
