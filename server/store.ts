import fs from 'fs';
import path from 'path';
import {
  LOCAL_CATEGORIES,
  LOCAL_PRODUCTS,
  LOCAL_SETTINGS,
} from '../src/data/localStorefront';
import type {
  Category,
  Order,
  OrderItemSnapshot,
  Product,
  ShopSettings,
  StoreData,
} from '../src/types';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

const SEED_CATEGORIES: Category[] = LOCAL_CATEGORIES;
const SEED_PRODUCTS: Product[] = LOCAL_PRODUCTS;
const DEFAULT_SETTINGS: ShopSettings = LOCAL_SETTINGS;

function ensureStoreFile(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreData = {
      categories: SEED_CATEGORIES,
      products: SEED_PRODUCTS,
      orders: [],
      questions: [],
      settings: DEFAULT_SETTINGS,
      staff: [],
      nextOrderSeq: 1001,
    };
    writeStore(initial);
    return initial;
  }
  const raw = fs.readFileSync(STORE_PATH, 'utf-8');
  return JSON.parse(raw) as StoreData;
}

export function readStore(): StoreData {
  return ensureStoreFile();
}

export function writeStore(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function getEffectiveUnitPrice(product: Product, now = new Date()): number {
  if (product.salePricePkr != null && product.salePricePkr > 0 && product.salePricePkr < product.pricePkr) {
    const today = now.toISOString().slice(0, 10);
    const afterStart = !product.saleStartDate || today >= product.saleStartDate;
    const beforeEnd = !product.saleEndDate || today <= product.saleEndDate;
    if (afterStart && beforeEnd) {
      return product.salePricePkr;
    }
  }
  return product.pricePkr;
}

export function computeDeliveryFee(
  settings: ShopSettings,
  subtotalPkr: number,
  city: string,
  deliveryMethod: 'delivery' | 'pickup'
): number {
  if (deliveryMethod === 'pickup' && settings.localPickupEnabled) {
    return 0;
  }
  if (settings.freeDeliveryThresholdPkr > 0 && subtotalPkr >= settings.freeDeliveryThresholdPkr) {
    return 0;
  }
  const matched = settings.cityDeliveryFees.find(
    (c) => c.city.toLowerCase() === city.trim().toLowerCase()
  );
  return matched ? matched.feePkr : settings.defaultDeliveryFeePkr;
}

export function buildValidatedOrderItems(
  requestedItems: Array<{
    productId: string;
    quantity: number;
    selectedColor?: string;
    selectedSize?: string;
    garmentKind?: OrderItemSnapshot['garmentKind'];
    styleOptions?: OrderItemSnapshot['styleOptions'];
    measurements?: OrderItemSnapshot['measurements'];
  }>,
  products: Product[]
): {
  items: OrderItemSnapshot[];
  subtotalPkr: number;
  warnings: string[];
  warningsUr: string[];
  unavailableProductIds: string[];
} {
  const items: OrderItemSnapshot[] = [];
  const warnings: string[] = [];
  const warningsUr: string[] = [];
  const unavailableProductIds: string[] = [];
  let subtotalPkr = 0;

  for (const reqItem of requestedItems) {
    const product = products.find((p) => p.id === reqItem.productId && !p.archived);
    if (!product) {
      unavailableProductIds.push(reqItem.productId);
      warnings.push(`An item in your cart is no longer available.`);
      warningsUr.push(`Aap ke cart mein ek item ab dastiyab nahi hai.`);
      continue;
    }
    if (product.stock <= 0) {
      unavailableProductIds.push(product.id);
      warnings.push(`${product.name} is currently out of stock.`);
      warningsUr.push(`${product.name} filhaal stock mein maujood nahi hai.`);
      continue;
    }

    let qty = Number(reqItem.quantity);
    if (!Number.isFinite(qty) || qty < product.minQty) {
      qty = product.minQty;
      warnings.push(`Quantity for ${product.name} adjusted to minimum ${product.minQty} ${product.unit}.`);
      warningsUr.push(`${product.name} ki miqdar kam az kam ${product.minQty} ${product.unit} kar di gayi.`);
    }
    // Snap to step cleanly
    const steps = Math.round((qty - product.minQty) / product.qtyStep);
    qty = Number((product.minQty + Math.max(0, steps) * product.qtyStep).toFixed(2));

    if (qty > product.stock) {
      qty = product.stock;
      warnings.push(`Quantity for ${product.name} adjusted to available stock (${product.stock}).`);
      warningsUr.push(`${product.name} ki miqdar maujooda stock (${product.stock}) ke mutabiq set ki gayi.`);
    }

    const unitPricePkr = getEffectiveUnitPrice(product);
    const stitchingFeePkr = product.type === 'stitching' ? Number(product.stitchingFeePkr || 0) : 0;
    const lineTotalPkr = Math.round((unitPricePkr + stitchingFeePkr) * qty);
    subtotalPkr += lineTotalPkr;

    items.push({
      productId: product.id,
      sku: product.sku,
      name: product.name,
      type: product.type,
      unit: product.unit,
      unitPricePkr,
      stitchingFeePkr,
      quantity: qty,
      lineTotalPkr,
      selectedColor: reqItem.selectedColor,
      selectedSize: reqItem.selectedSize,
      garmentKind: reqItem.garmentKind || product.garmentKind,
      styleOptions: reqItem.styleOptions,
      measurements: reqItem.measurements,
    });
  }

  return { items, subtotalPkr, warnings, warningsUr, unavailableProductIds };
}
