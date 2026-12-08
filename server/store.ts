import fs from 'fs';
import path from 'path';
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

const SEED_CATEGORIES: Category[] = [
  {
    id: 'cat-mens-cotton',
    nameEn: "Men's Cotton & Boski",
    nameUr: 'Mardana Cotton aur Boski',
    descriptionEn: 'Fine Egyptian cotton, soft boski, and breathable summer suiting sold by the metre.',
    descriptionUr: 'Aala Misri cotton, naram boski aur garmiyon ka mardana kapra metre ke hisaab se.',
    archived: false,
  },
  {
    id: 'cat-wash-wear',
    nameEn: 'Wash & Wear Suiting',
    nameUr: 'Wash & Wear Suiting',
    descriptionEn: 'Wrinkle-resistant tropical and winter wash & wear fabrics sold by the metre or yard.',
    descriptionUr: 'Baghair silwat ke rozmarra aur formal pehnaway ke liye behtareen wash & wear kapra.',
    archived: false,
  },
  {
    id: 'cat-readymade',
    nameEn: 'Ready-Made Gents Wear',
    nameUr: 'Tayyar Mardana Kapray',
    descriptionEn: 'Ready-to-wear men’s Shalwar Kameez and classic kurtas in standard sizes.',
    descriptionUr: 'Standard sizes mein foran pehanne ke liye tayyar mardana Shalwar Kameez aur kurtas.',
    archived: false,
  },
  {
    id: 'cat-stitching',
    nameEn: 'Gents Custom Stitching',
    nameUr: 'Mardana Custom Silai',
    descriptionEn: 'Made-to-measure gents tailoring for Shalwar Kameez, Kurta Pajama, and Waistcoats.',
    descriptionUr: 'Aap ke naap ke mutabiq mardana Shalwar Kameez, Kurta Pajama aur Waistcoat ki nafees silai.',
    archived: false,
  },
];

const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-egyptian-cotton',
    sku: 'MFS-EC-101',
    name: 'Royal Giza Egyptian Cotton',
    categoryId: 'cat-mens-cotton',
    type: 'fabric',
    descriptionEn:
      'Long-staple 100% Egyptian Giza cotton with a crisp, breathable drape suited for year-round gents Shalwar Kameez and formal wear.',
    descriptionUr:
      '100% khalis Misri Giza cotton jo garmi aur mausam-e-bahar dono mein aaramdeh aur shandar mardana look deti hai.',
    material: '100% Egyptian Cotton',
    unit: 'metre',
    pricePkr: 1450,
    salePricePkr: null,
    saleStartDate: null,
    saleEndDate: null,
    minQty: 2,
    qtyStep: 0.5,
    stock: 48,
    lowStockThreshold: 8,
    leadTimeEn: 'Dispatches within 24 hours',
    leadTimeUr: '24 ghantay mein dispatch',
    colors: [
      { name: 'Midnight Navy', hex: '#0F2744' },
      { name: 'Warm Ivory', hex: '#EDE6D6' },
      { name: 'Charcoal Slate', hex: '#334155' },
    ],
    sizes: [],
    careNotesEn: 'Cold gentle wash, mild detergent, steam press while slightly damp.',
    careNotesUr: 'Thanday pani se halki dhulai aur halka nami mein istari karein.',
    images: ['/src/assets/images/fabric_egyptian_cotton_1796657303348.jpg'],
    featured: true,
    newArrival: true,
    bestSeller: true,
    archived: false,
    createdAt: '2026-11-20T09:00:00.000Z',
  },
  {
    id: 'prod-wash-n-wear',
    sku: 'MFS-WW-108',
    name: 'Sultan Matte Wash & Wear',
    categoryId: 'cat-wash-wear',
    type: 'fabric',
    descriptionEn:
      'Smooth fall, crease-resistant gents suiting weave crafted for everyday office wear and Friday gatherings.',
    descriptionUr:
      'Baghair silwat ke naram matte fall wala mardana wash & wear kapra jo rozmarra aur Jummah ke liye behtareen hai.',
    material: 'Micro-Spun Poly-Viscose Blend',
    unit: 'yard',
    pricePkr: 1150,
    salePricePkr: null,
    saleStartDate: null,
    saleEndDate: null,
    minQty: 2,
    qtyStep: 0.5,
    stock: 32,
    lowStockThreshold: 6,
    leadTimeEn: 'Dispatches within 24 hours',
    leadTimeUr: '24 ghantay mein dispatch',
    colors: [
      { name: 'Deep Charcoal', hex: '#1F2937' },
      { name: 'Warm Sand', hex: '#B79E7E' },
      { name: 'Forest Teal', hex: '#0D7377' },
    ],
    sizes: [],
    careNotesEn: 'Machine washable; hang dry for near zero ironing.',
    careNotesUr: 'Machine mein dho sakte hain; latka kar sukhane se istari ki zaroorat kam hoti hai.',
    images: ['/src/assets/images/fabric_wash_n_wear_1796657303657.jpg'],
    featured: true,
    newArrival: false,
    bestSeller: true,
    archived: false,
    createdAt: '2026-11-18T09:00:00.000Z',
  },
  {
    id: 'prod-quetta-boski',
    sku: 'MFS-BK-114',
    name: 'Quetta Classic Spun Boski',
    categoryId: 'cat-mens-cotton',
    type: 'fabric',
    descriptionEn:
      'Rich cream and deep navy spun boski suiting with a silky soft touch, prized for Eid, weddings, and formal occasions.',
    descriptionUr:
      'Naram aur shandar fall wala classic spun boski kapra jo Eid, shadi aur khaas taqreebat ke liye pasand kiya jata hai.',
    material: 'Spun Silk-Finish Boski',
    unit: 'metre',
    pricePkr: 1850,
    salePricePkr: 1650,
    saleStartDate: '2026-11-01',
    saleEndDate: '2027-02-01',
    minQty: 2,
    qtyStep: 0.5,
    stock: 28,
    lowStockThreshold: 6,
    leadTimeEn: 'Dispatches within 24 hours',
    leadTimeUr: '24 ghantay mein dispatch',
    colors: [
      { name: 'Cream Boski', hex: '#EDE4D0' },
      { name: 'Deep Teal', hex: '#0D4F59' },
      { name: 'Midnight Navy', hex: '#0F2744' },
    ],
    sizes: [],
    careNotesEn: 'Dry clean or gentle cold hand wash.',
    careNotesUr: 'Dry clean ya thanday pani se halka haath se dhoyein.',
    images: ['/src/assets/images/hero_fabric_atelier_1796657302509.jpg'],
    featured: true,
    newArrival: true,
    bestSeller: true,
    archived: false,
    createdAt: '2026-11-26T09:00:00.000Z',
  },
  {
    id: 'prod-ready-shalwar-kameez',
    sku: 'MFS-RM-301',
    name: "Tailored Men's Navy Cotton Shalwar Kameez",
    categoryId: 'cat-readymade',
    type: 'readymade',
    descriptionEn:
      'Pre-shrunk cotton Shalwar Kameez finished with structured band collar, concealed placket buttons, and deep side pockets.',
    descriptionUr:
      'Shrink-free cotton Shalwar Kameez jis mein mazboot ban collar, saaf patti buttons aur gahri side pockets hain.',
    material: 'Mercerized Pure Cotton',
    unit: 'piece',
    pricePkr: 4650,
    salePricePkr: null,
    saleStartDate: null,
    saleEndDate: null,
    minQty: 1,
    qtyStep: 1,
    stock: 9,
    lowStockThreshold: 4,
    leadTimeEn: 'Ready to dispatch in 1–2 days',
    leadTimeUr: '1–2 din mein bhejne ke liye tayyar',
    colors: [
      { name: 'Deep Navy', hex: '#0F2744' },
      { name: 'Classic Cream', hex: '#EAE3D2' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    careNotesEn: 'Wash separately on first wash; warm iron.',
    careNotesUr: 'Pehli dafa alag dhoyein; darmiyani istari karein.',
    images: ['/src/assets/images/stitched_shalwar_kameez_1796657305978.jpg'],
    featured: true,
    newArrival: true,
    bestSeller: false,
    archived: false,
    createdAt: '2026-11-28T09:00:00.000Z',
  },
  {
    id: 'prod-stitch-mens-sk',
    sku: 'MFS-CS-401',
    name: "Custom Bespoke Men's Shalwar Kameez",
    categoryId: 'cat-stitching',
    type: 'stitching',
    descriptionEn:
      'Bespoke made-to-measure gents tailoring with choice of Ban or Shirt collar, cuff or straight sleeves, and shop fabric or customer-supplied cloth.',
    descriptionUr:
      'Aap ke naap ke mutabiq mukammal mardana silai: Ban ya Shirt collar, cuff ya seedhi aasteen, saaf aur mazboot finishing ke saath.',
    material: 'Includes Egyptian Cotton (or Stitching-Only Option)',
    unit: 'suit',
    pricePkr: 3600,
    salePricePkr: null,
    saleStartDate: null,
    saleEndDate: null,
    minQty: 1,
    qtyStep: 1,
    stock: 25,
    lowStockThreshold: 5,
    leadTimeEn: '5–7 working days for tailoring',
    leadTimeUr: 'Silai ke liye 5–7 karobari din',
    colors: [
      { name: 'Midnight Navy Fabric', hex: '#0F2744' },
      { name: 'Warm Ivory Fabric', hex: '#EDE6D6' },
      { name: 'Customer Supplied Cloth', hex: '#94A3B8' },
    ],
    sizes: ['S (38)', 'M (40)', 'L (42)', 'XL (44)'],
    garmentKind: 'shalwar_kameez_men',
    stitchingFeePkr: 1850,
    careNotesEn: 'Our master tailor confirms measurements on 0321-3034757 before cutting fabric.',
    careNotesUr: 'Kapra katne se pehle master darzi 0321-3034757 se aap se naap ki tasdeeq karega.',
    images: ['/src/assets/images/stitched_shalwar_kameez_1796657305978.jpg'],
    featured: true,
    newArrival: false,
    bestSeller: true,
    archived: false,
    createdAt: '2026-11-12T09:00:00.000Z',
  },
  {
    id: 'prod-stitch-waistcoat',
    sku: 'MFS-CS-405',
    name: "Custom Gents Tailored Waistcoat",
    categoryId: 'cat-stitching',
    type: 'stitching',
    descriptionEn:
      'Structured gents waistcoat tailored to your exact chest, waist, and shoulder measurements with inner pocket and quality lining.',
    descriptionUr:
      'Aap ke sahi naap par tayyar mardana waistcoat, andarooni jeb aur mazboot astar (lining) ke saath.',
    material: 'Tropical Suiting / Customer Cloth',
    unit: 'piece',
    pricePkr: 2800,
    salePricePkr: null,
    saleStartDate: null,
    saleEndDate: null,
    minQty: 1,
    qtyStep: 1,
    stock: 20,
    lowStockThreshold: 4,
    leadTimeEn: '6–8 working days for tailoring',
    leadTimeUr: 'Silai ke liye 6–8 karobari din',
    colors: [
      { name: 'Charcoal Navy', hex: '#1F2937' },
      { name: 'Warm Sand', hex: '#B79E7E' },
      { name: 'Customer Supplied Cloth', hex: '#94A3B8' },
    ],
    sizes: ['S (38)', 'M (40)', 'L (42)', 'XL (44)'],
    garmentKind: 'waistcoat',
    stitchingFeePkr: 1950,
    careNotesEn: 'Dry clean recommended for structured waistcoat interfacing.',
    careNotesUr: 'Waistcoat ki finishing barkarar rakhne ke liye dry clean behtar hai.',
    images: ['/src/assets/images/fabric_wash_n_wear_1796657303657.jpg'],
    featured: true,
    newArrival: true,
    bestSeller: false,
    archived: false,
    createdAt: '2026-12-01T09:00:00.000Z',
  },
];

const DEFAULT_SETTINGS: ShopSettings = {
  shopNameEn: 'Madina Fabrics and Stitch',
  shopNameUr: 'Madina Fabrics & Stitch',
  taglineEn: "Gents Fabrics by the Metre & Made-to-Measure Tailoring · Quetta",
  taglineUr: 'Mardana Kapray Metre ke Hisaab se aur Sahi Naap ki Nafees Silai · Quetta',
  heroTitleEn: 'Fine gents textiles, tailored to your exact measure.',
  heroTitleUr: 'Aala mardana kapray aur aap ke sahi naap par behtareen silai.',
  heroSubtitleEn:
    'Browse unstitched gents fabrics by the metre or yard, ready-made Shalwar Kameez, and custom stitching with clear PKR pricing and confirmation before cutting.',
  heroSubtitleUr:
    'Metre ya yard ke hisaab se mardana kapray, tayyar Shalwar Kameez aur custom silai — saaf PKR qeematein aur silai se pehle mukammal tasdeeq.',
  aboutEn:
    'Madina Fabrics and Stitch is an exclusive gents textile shop and custom tailoring studio located at Shop No. F-35 & 36, Makkah Mall, Nawan Kili, Quetta. We offer fine men’s cotton, boski, wash & wear, ready-made Shalwar Kameez, and bespoke stitching with measurement verification over phone or WhatsApp before cutting.',
  aboutUr:
    'Madina Fabrics and Stitch khaas mardana kapray aur silai ki dukaan hai jo Shop No. F-35 & 36, Makkah Mall, Nawan Kili, Quetta mein waqe hai. Yahan aala mardana cotton, boski, wash & wear, tayyar Shalwar Kameez aur aap ke naap par custom silai ki sahulat mojood hai, aur kapra katne se pehle phone ya WhatsApp par naap confirm kiya jata hai.',
  phone: '0321-3034757',
  whatsappNumber: '923213034757',
  email: 'orders@madinafabrics.pk',
  addressEn: 'Shop No. F-35 & 36, Makkah Mall, Nawan Kili, Quetta',
  addressUr: 'Shop No. F-35 & 36, Makkah Mall, Nawan Kili, Quetta',
  openingHoursEn: 'Monday – Saturday: 10:30 AM – 9:30 PM · Friday Break: 1:00 PM – 2:30 PM · Sunday: Closed',
  openingHoursUr: 'Peer ta Hafta: Subah 10:30 – Raat 9:30 · Jummah Waqfa: 1:00 – 2:30 · Itwar: Band',
  deliveryPolicyEn:
    'Unstitched gents fabrics and ready-made items dispatch within 24–48 hours. Custom stitching orders require 5–8 working days after measurement confirmation. Free delivery across Pakistan on orders of Rs. 8,000 or more, or free pickup from our Makkah Mall, Nawan Kili, Quetta shop.',
  deliveryPolicyUr:
    'Unstitched mardana kapray aur tayyar libaas 24–48 ghantay mein bhej diye jate hain. Custom silai naap confirm hone ke baad 5–8 karobari din leti hai. Rs. 8,000 ya is se zyada ke order par delivery muft hai, aur Makkah Mall, Nawan Kili, Quetta dukaan se pickup bhi muft hai.',
  returnsPolicyEn:
    'Unstitched, uncut fabric and unworn ready-made items may be exchanged within 7 days if tags and folds are intact. Custom-stitched garments cannot be returned once cut to your confirmed measurements, though complimentary minor fitting adjustments are happily provided.',
  returnsPolicyUr:
    'Bina kata hua kapra aur na-pehna hua ready-made libaas 7 din ke andar tabdeel ho sakta hai. Confirm shuda naap par silay hue kapray wapas nahi ho sakte, lekin halki fitting ki islah muft kar di jati hai.',
  privacyNoticeEn:
    'Your phone number, delivery address, and personal garment measurements are kept strictly private and used only by Madina Fabrics and Stitch staff to verify and fulfill your order.',
  privacyNoticeUr:
    'Aap ka phone number, address aur silai ka naap bilkul mehfooz rakha jata hai aur sirf aap ka order tayyar aur deliver karne ke liye istemal hota hai.',
  localPickupEnabled: true,
  freeDeliveryThresholdPkr: 8000,
  defaultDeliveryFeePkr: 350,
  cityDeliveryFees: [
    { city: 'Quetta', feePkr: 150 },
    { city: 'Karachi', feePkr: 300 },
    { city: 'Lahore', feePkr: 350 },
    { city: 'Islamabad', feePkr: 350 },
    { city: 'Rawalpindi', feePkr: 350 },
    { city: 'Peshawar', feePkr: 350 },
    { city: 'Multan', feePkr: 350 },
    { city: 'Other City (Pakistan)', feePkr: 400 },
  ],
  paymentMethods: {
    codEnabled: true,
    bankEnabled: true,
    bankDetailsEn:
      'Bank Transfer · Title: Madina Fabrics and Stitch · Contact 0321-3034757 for IBAN/account confirmation. Orders are marked Confirmed after manual payment verification.',
    bankDetailsUr:
      'Bank Transfer · Naam: Madina Fabrics and Stitch · Account/IBAN ke liye 0321-3034757 par rabta karein. Payment ki manual tasdeeq ke baad order confirm hoga.',
    walletEnabled: true,
    walletDetailsEn:
      'JazzCash / Easypaisa · Title: Madina Fabrics · Mobile Account: 0321-3034757. Please enter your Transaction ID or share a screenshot on WhatsApp after placing the order.',
    walletDetailsUr:
      'JazzCash / Easypaisa · Naam: Madina Fabrics · Number: 0321-3034757. Order ke baad Transaction ID likhein ya WhatsApp par screenshot bhejein.',
  },
  faqs: [
    {
      id: 'faq-1',
      questionEn: 'How much fabric do I need for a full gents Shalwar Kameez?',
      questionUr: 'Ek mukammal mardana Shalwar Kameez ke liye kitna kapra chahiye hota hai?',
      answerEn:
        'Standard adult men’s Shalwar Kameez requires 4 to 4.5 metres (or 4.5 to 5 yards) depending on height and fabric width.',
      answerUr:
        'Aam tor par mardana Shalwar Kameez ke liye qad aur kapray ke arz ke mutabiq 4 se 4.5 metre (ya 4.5 se 5 yard) kapra darkar hota hai.',
    },
    {
      id: 'faq-2',
      questionEn: 'Will you confirm my measurements before cutting custom fabric?',
      questionUr: 'Kya custom silai mein kapra katne se pehle naap confirm kiya jata hai?',
      answerEn:
        'Yes. Our tailoring desk reviews every custom measurement form and contacts you from 0321-3034757 via your preferred method before cutting.',
      answerUr:
        'Jee haan. Hamara tailoring staff har naap check kar ke 0321-3034757 se aap ke pasandeeda tareeqay (WhatsApp ya call) se tasdeeq karta hai, phir kapra kata jata hai.',
    },
    {
      id: 'faq-3',
      questionEn: 'Can I pick up my order from the Quetta shop?',
      questionUr: 'Kya mein Quetta dukaan se khud order pickup kar sakta hoon?',
      answerEn:
        'Yes! Select Local Shop Pickup at checkout and collect your order free of delivery charges from Shop No. F-35 & 36, Makkah Mall, Nawan Kili, Quetta.',
      answerUr:
        'Jee haan! Checkout par Local Shop Pickup chunein aur bina delivery charges ke Shop No. F-35 & 36, Makkah Mall, Nawan Kili, Quetta se apna order le lein.',
    },
  ],
};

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
