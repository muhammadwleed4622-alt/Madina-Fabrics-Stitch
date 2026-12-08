import type { GarmentKind, Language, Product } from '../types';

export function formatPkr(amount: number): string {
  const rounded = Math.round(Number(amount || 0));
  return `Rs. ${rounded.toLocaleString('en-PK')}`;
}

export function getEffectivePrice(product: Product): {
  price: number;
  isOnSale: boolean;
  originalPrice: number;
} {
  if (
    product.salePricePkr != null &&
    product.salePricePkr > 0 &&
    product.salePricePkr < product.pricePkr
  ) {
    const today = new Date().toISOString().slice(0, 10);
    const afterStart = !product.saleStartDate || today >= product.saleStartDate;
    const beforeEnd = !product.saleEndDate || today <= product.saleEndDate;
    if (afterStart && beforeEnd) {
      return {
        price: product.salePricePkr,
        isOnSale: true,
        originalPrice: product.pricePkr,
      };
    }
  }
  return {
    price: product.pricePkr,
    isOnSale: false,
    originalPrice: product.pricePkr,
  };
}

export function getStockLevel(product: Product): 'in' | 'low' | 'out' {
  if (product.stock <= 0) return 'out';
  if (product.stock <= product.lowStockThreshold) return 'low';
  return 'in';
}

export interface MeasurementFieldDef {
  key: string;
  labelEn: string;
  labelUr: string;
  guideEn: string;
  guideUr: string;
  placeholderIn: string;
  placeholderCm: string;
}

export const GARMENT_OPTIONS: Array<{
  kind: GarmentKind;
  labelEn: string;
  labelUr: string;
  collarsEn: string[];
  sleevesEn: string[];
  trousersEn: string[];
  finishingEn: string[];
}> = [
  {
    kind: 'shalwar_kameez_men',
    labelEn: "Men's Shalwar Kameez",
    labelUr: 'Mardana Shalwar Kameez',
    collarsEn: ['Classic Ban Collar', 'Shirt Collar', 'Round Neck / Kurta Patti'],
    sleevesEn: ['Cuff Sleeve', 'Straight Open Sleeve'],
    trousersEn: ['Traditional Shalwar', 'Straight Pajama / Trouser'],
    finishingEn: ['Single Stitch', 'Double Stitch + Side Pockets', 'Concealed Placket'],
  },
  {
    kind: 'kurta_pajama_men',
    labelEn: "Men's Kurta Pajama",
    labelUr: 'Mardana Kurta Pajama',
    collarsEn: ['Round Neck / Kurta Patti', 'Classic Ban Collar', 'Mandarin Collar'],
    sleevesEn: ['Straight Open Sleeve', 'Cuff Sleeve'],
    trousersEn: ['Straight Pajama / Trouser', 'Traditional Shalwar'],
    finishingEn: ['Single Stitch + Side Pockets', 'Double Stitch', 'Contrast Piping'],
  },
  {
    kind: 'waistcoat',
    labelEn: "Men's Tailored Waistcoat",
    labelUr: 'Mardana Waistcoat',
    collarsEn: ['Mandarin / Ban Collar', 'V-Neck No Collar'],
    sleevesEn: ['Sleeveless'],
    trousersEn: ['Waistcoat Only'],
    finishingEn: ['Horn / Matte Buttons + Inner Pocket', 'Metal Buttons'],
  },
];

export const GARMENT_MEASUREMENT_FIELDS: Record<GarmentKind, MeasurementFieldDef[]> = {
  shalwar_kameez_men: [
    {
      key: 'kameezLength',
      labelEn: 'Kameez Length',
      labelUr: 'Qameez ki Lambai',
      guideEn: 'Top of shoulder seam straight down to hem.',
      guideUr: 'Kandhay ke jor se seedha neeche daman tak.',
      placeholderIn: '40',
      placeholderCm: '102',
    },
    {
      key: 'chest',
      labelEn: 'Chest',
      labelUr: 'Chhati (Chest)',
      guideEn: 'Across the chest 1 inch below armhole (full round or half width — mention in notes if half).',
      guideUr: 'Baghal se 1 inch neeche chaudaai / gher.',
      placeholderIn: '42',
      placeholderCm: '107',
    },
    {
      key: 'waist',
      labelEn: 'Waist',
      labelUr: 'Kamar (Waist)',
      guideEn: 'Mid-torso circumference at natural waist.',
      guideUr: 'Qameez ke darmiyani hissay ka gher.',
      placeholderIn: '38',
      placeholderCm: '97',
    },
    {
      key: 'shoulder',
      labelEn: 'Shoulder (Teera)',
      labelUr: 'Teera / Kandha',
      guideEn: 'From left shoulder seam edge to right shoulder seam edge across back.',
      guideUr: 'Ek kandhay ke kinare se doosray kandhay tak.',
      placeholderIn: '18.5',
      placeholderCm: '47',
    },
    {
      key: 'sleeve',
      labelEn: 'Sleeve Length',
      labelUr: 'Aasteen ki Lambai',
      guideEn: 'Shoulder seam down to wrist / cuff end.',
      guideUr: 'Kandhay se kalai / cuff ke sire tak.',
      placeholderIn: '24.5',
      placeholderCm: '62',
    },
    {
      key: 'collar',
      labelEn: 'Collar / Neck',
      labelUr: 'Collar / Gala',
      guideEn: 'Comfortably around base of neck.',
      guideUr: 'Gardan ke gird aaramdeh naap.',
      placeholderIn: '16',
      placeholderCm: '41',
    },
    {
      key: 'shalwarLength',
      labelEn: 'Shalwar Length',
      labelUr: 'Shalwar ki Lambai',
      guideEn: 'Waistband top down to ankle.',
      guideUr: 'Nefay se takhnay (ankle) tak.',
      placeholderIn: '39',
      placeholderCm: '99',
    },
    {
      key: 'pancha',
      labelEn: 'Bottom Opening (Pancha)',
      labelUr: 'Pancha / Paincha',
      guideEn: 'Flat width of ankle opening.',
      guideUr: 'Neeche painchay ki chaudaai.',
      placeholderIn: '8',
      placeholderCm: '20',
    },
  ],
  kurta_pajama_men: [
    {
      key: 'kurtaLength',
      labelEn: 'Kurta Length',
      labelUr: 'Kurta ki Lambai',
      guideEn: 'Shoulder seam straight down to hem.',
      guideUr: 'Kandhay se daman tak lambai.',
      placeholderIn: '41',
      placeholderCm: '104',
    },
    {
      key: 'chest',
      labelEn: 'Chest',
      labelUr: 'Chhati (Chest)',
      guideEn: 'Full circumference across chest.',
      guideUr: 'Chhati ka mukammal gher.',
      placeholderIn: '42',
      placeholderCm: '107',
    },
    {
      key: 'waist',
      labelEn: 'Waist',
      labelUr: 'Kamar',
      guideEn: 'Natural waistline circumference.',
      guideUr: 'Kamar ka gher.',
      placeholderIn: '38',
      placeholderCm: '97',
    },
    {
      key: 'shoulder',
      labelEn: 'Shoulder (Teera)',
      labelUr: 'Teera / Kandha',
      guideEn: 'Edge to edge across upper back.',
      guideUr: 'Ek kandhay se doosray tak.',
      placeholderIn: '18.5',
      placeholderCm: '47',
    },
    {
      key: 'sleeve',
      labelEn: 'Sleeve Length',
      labelUr: 'Aasteen ki Lambai',
      guideEn: 'Shoulder seam to wrist end.',
      guideUr: 'Kandhay se kalai tak.',
      placeholderIn: '24',
      placeholderCm: '61',
    },
    {
      key: 'collar',
      labelEn: 'Collar / Neck',
      labelUr: 'Collar / Gala',
      guideEn: 'Around base of neck.',
      guideUr: 'Gardan ke gird naap.',
      placeholderIn: '16',
      placeholderCm: '41',
    },
    {
      key: 'pajamaLength',
      labelEn: 'Pajama / Trouser Length',
      labelUr: 'Pajama / Trouser Lambai',
      guideEn: 'Waist to ankle.',
      guideUr: 'Kamar se takhnay tak.',
      placeholderIn: '39',
      placeholderCm: '99',
    },
  ],
  waistcoat: [
    {
      key: 'length',
      labelEn: 'Waistcoat Length',
      labelUr: 'Waistcoat Lambai',
      guideEn: 'Back collar seam down to hem.',
      guideUr: 'Peechay collar ke jor se neeche tak.',
      placeholderIn: '27',
      placeholderCm: '69',
    },
    {
      key: 'chest',
      labelEn: 'Chest',
      labelUr: 'Chhati (Chest)',
      guideEn: 'Full chest over shirt.',
      guideUr: 'Qameez ke oopar chhati ka gher.',
      placeholderIn: '42',
      placeholderCm: '107',
    },
    {
      key: 'waist',
      labelEn: 'Waist',
      labelUr: 'Kamar',
      guideEn: 'Waist over shirt.',
      guideUr: 'Qameez ke oopar kamar.',
      placeholderIn: '38',
      placeholderCm: '97',
    },
    {
      key: 'shoulder',
      labelEn: 'Shoulder',
      labelUr: 'Teera',
      guideEn: 'Across shoulders.',
      guideUr: 'Kandhay se kandhay tak.',
      placeholderIn: '18',
      placeholderCm: '46',
    },
  ],
};

export function getMeasurementLabel(field: MeasurementFieldDef, lang: Language): string {
  return lang === 'ur' ? field.labelUr : field.labelEn;
}
