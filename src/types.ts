export type Language = 'en' | 'ur';

export type ProductType = 'fabric' | 'readymade' | 'stitching';
export type ProductUnit = 'metre' | 'yard' | 'piece' | 'suit';
export type GarmentKind =
  | 'shalwar_kameez_men'
  | 'kurta_pajama_men'
  | 'waistcoat';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Category {
  id: string;
  nameEn: string;
  nameUr: string;
  descriptionEn: string;
  descriptionUr: string;
  archived: boolean;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  categoryId: string;
  type: ProductType;
  descriptionEn: string;
  descriptionUr: string;
  material: string;
  unit: ProductUnit;
  pricePkr: number;
  salePricePkr?: number | null;
  saleStartDate?: string | null;
  saleEndDate?: string | null;
  minQty: number;
  qtyStep: number;
  stock: number;
  lowStockThreshold: number;
  leadTimeEn: string;
  leadTimeUr: string;
  colors: ProductColor[];
  sizes: string[];
  garmentKind?: GarmentKind;
  stitchingFeePkr?: number;
  careNotesEn: string;
  careNotesUr: string;
  images: string[];
  featured: boolean;
  newArrival: boolean;
  bestSeller: boolean;
  archived: boolean;
  createdAt: string;
}

export interface StitchingStyleOptions {
  collarOrNeckline?: string;
  sleeveStyle?: string;
  trouserStyle?: string;
  finishing?: string;
}

export interface MeasurementPayload {
  mode: 'standard_size' | 'custom_measure';
  standardSize?: string;
  unit: 'inches' | 'cm';
  values: Record<string, string>;
  notes?: string;
  confirmedAccurate: boolean;
  referencePhotoDataUrl?: string;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
  garmentKind?: GarmentKind;
  styleOptions?: StitchingStyleOptions;
  measurements?: MeasurementPayload;
}

export type OrderStatus =
  | 'new'
  | 'awaiting_confirmation'
  | 'confirmed'
  | 'preparing_stitching'
  | 'ready_dispatched'
  | 'delivered'
  | 'cancelled'
  | 'refunded_returned';

export type PaymentMethod = 'cod' | 'bank_transfer' | 'mobile_wallet';

export interface OrderItemSnapshot {
  productId: string;
  sku: string;
  name: string;
  type: ProductType;
  unit: ProductUnit;
  unitPricePkr: number;
  stitchingFeePkr: number;
  quantity: number;
  lineTotalPkr: number;
  selectedColor?: string;
  selectedSize?: string;
  garmentKind?: GarmentKind;
  styleOptions?: StitchingStyleOptions;
  measurements?: MeasurementPayload;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  note?: string;
  updatedBy: string;
  timestamp: string;
}

export interface OrderInternalNote {
  note: string;
  author: string;
  timestamp: string;
}

export interface Order {
  id: string;
  reference: string;
  createdAt: string;
  status: OrderStatus;
  statusHistory: OrderStatusHistoryEntry[];
  customer: {
    name: string;
    phone: string;
    email?: string;
    city: string;
    address: string;
    preferredContact: 'whatsapp' | 'phone' | 'sms';
    deliveryMethod: 'delivery' | 'pickup';
    notes?: string;
  };
  items: OrderItemSnapshot[];
  subtotalPkr: number;
  deliveryFeePkr: number;
  discountPkr: number;
  totalPkr: number;
  payment: {
    method: PaymentMethod;
    status: 'pending' | 'awaiting_verification' | 'verified';
    referenceNote?: string;
  };
  internalNotes: OrderInternalNote[];
}

export interface ProductQuestion {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  phone: string;
  question: string;
  createdAt: string;
  answered: boolean;
  staffReply?: string;
}

export interface CityDeliveryRule {
  city: string;
  feePkr: number;
}

export interface FaqItem {
  id: string;
  questionEn: string;
  questionUr: string;
  answerEn: string;
  answerUr: string;
}

export interface ShopSettings {
  shopNameEn: string;
  shopNameUr: string;
  taglineEn: string;
  taglineUr: string;
  heroTitleEn: string;
  heroTitleUr: string;
  heroSubtitleEn: string;
  heroSubtitleUr: string;
  aboutEn: string;
  aboutUr: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  addressEn: string;
  addressUr: string;
  openingHoursEn: string;
  openingHoursUr: string;
  deliveryPolicyEn: string;
  deliveryPolicyUr: string;
  returnsPolicyEn: string;
  returnsPolicyUr: string;
  privacyNoticeEn: string;
  privacyNoticeUr: string;
  localPickupEnabled: boolean;
  freeDeliveryThresholdPkr: number;
  defaultDeliveryFeePkr: number;
  cityDeliveryFees: CityDeliveryRule[];
  paymentMethods: {
    codEnabled: boolean;
    bankEnabled: boolean;
    bankDetailsEn: string;
    bankDetailsUr: string;
    walletEnabled: boolean;
    walletDetailsEn: string;
    walletDetailsUr: string;
  };
  faqs: FaqItem[];
}

export type StaffRole = 'owner' | 'staff';

export interface StaffAccount {
  id: string;
  username: string;
  displayName: string;
  role: StaffRole;
  salt: string;
  passwordHash: string;
  createdAt: string;
  active: boolean;
}

export interface StoreData {
  categories: Category[];
  products: Product[];
  orders: Order[];
  questions: ProductQuestion[];
  settings: ShopSettings;
  staff: StaffAccount[];
  nextOrderSeq: number;
}

export interface CartQuoteResponse {
  items: OrderItemSnapshot[];
  subtotalPkr: number;
  deliveryFeePkr: number;
  totalPkr: number;
  warnings: string[];
  warningsUr: string[];
  unavailableProductIds: string[];
}
