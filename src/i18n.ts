import type { Language, OrderStatus, ProductUnit } from './types';

export const COPY: Record<
  Language,
  {
    // Navigation & Global
    brandShort: string;
    navHome: string;
    navCatalogue: string;
    navStitching: string;
    navTrack: string;
    navInfo: string;
    navStaff: string;
    cartButton: string;
    topUtilityNote: string;
    shopNow: string;
    exploreStitching: string;
    backToCatalogue: string;
    loadingStore: string;
    loadErrorTitle: string;
    retry: string;

    // Hero & Home
    heroKicker: string;
    trustCutToMeasure: string;
    trustClearPkr: string;
    trustConfirmBeforeCut: string;
    trustPickupAndDelivery: string;
    featuredHeading: string;
    featuredSub: string;
    viewAllCatalogue: string;
    categoriesHeading: string;
    stitchingSpotlightKicker: string;
    stitchingSpotlightTitle: string;
    stitchingSpotlightBody: string;
    stitchingSpotlightCta: string;

    // Catalogue & Filters
    catalogueHeading: string;
    catalogueSub: string;
    searchPlaceholder: string;
    filterAllTypes: string;
    filterFabric: string;
    filterReadymade: string;
    filterStitching: string;
    filterAllCategories: string;
    filterMaterial: string;
    filterAllMaterials: string;
    filterInStockOnly: string;
    maxPriceLabel: string;
    sortLabel: string;
    sortFeatured: string;
    sortPriceLow: string;
    sortPriceHigh: string;
    sortNewest: string;
    resetFilters: string;
    noProductsMatch: string;
    newArrivalLabel: string;
    bestSellerLabel: string;
    saleLabel: string;

    // Product Detail & Stock
    inStock: string;
    lowStock: string;
    outOfStock: string;
    unitNames: Record<ProductUnit, string>;
    selectColor: string;
    selectSize: string;
    quantityLabel: string;
    minQtyHint: string;
    materialLabel: string;
    leadTimeLabel: string;
    careNotesLabel: string;
    fabricPriceLabel: string;
    stitchingFeeLabel: string;
    addToCart: string;
    addedToCart: string;
    unavailableBtn: string;
    askQuestionTitle: string;
    askQuestionSub: string;
    yourName: string;
    yourPhone: string;
    yourQuestion: string;
    sendQuestion: string;
    questionSent: string;

    // Custom Stitching & Measurements
    stitchingModeLabel: string;
    modeStandardSize: string;
    modeCustomMeasure: string;
    garmentTypeLabel: string;
    styleOptionsHeading: string;
    collarOrNeckline: string;
    sleeveStyle: string;
    trouserStyle: string;
    finishingStyle: string;
    measurementUnitLabel: string;
    inches: string;
    cm: string;
    measurementsHeading: string;
    measurementsNote: string;
    tailoringNotesLabel: string;
    tailoringNotesPlaceholder: string;
    referencePhotoLabel: string;
    referencePhotoHint: string;
    confirmMeasurementsLabel: string;
    confirmMeasurementsError: string;

    // Cart & Checkout
    cartTitle: string;
    cartEmptyTitle: string;
    cartEmptyBody: string;
    browseFabrics: string;
    removeItem: string;
    subtotalLabel: string;
    deliveryEstimateLabel: string;
    freeLabel: string;
    totalLabel: string;
    proceedToCheckout: string;
    checkoutTitle: string;
    checkoutSub: string;
    backToCart: string;
    deliveryMethodLabel: string;
    homeDeliveryOption: string;
    localPickupOption: string;
    fullNameLabel: string;
    mobileLabel: string;
    mobileHint: string;
    emailOptionalLabel: string;
    cityLabel: string;
    fullAddressLabel: string;
    preferredContactLabel: string;
    contactWhatsapp: string;
    contactPhone: string;
    contactSms: string;
    orderNotesLabel: string;
    orderNotesPlaceholder: string;
    paymentMethodHeading: string;
    paymentCod: string;
    paymentCodDesc: string;
    paymentBank: string;
    paymentWallet: string;
    paymentRefNoteLabel: string;
    paymentRefPlaceholder: string;
    paymentVerificationDisclaimer: string;
    priceChangedNotice: string;
    placeOrderBtn: string;
    placingOrder: string;

    // Order Confirmation & Tracking
    orderConfirmedTitle: string;
    orderRefLabel: string;
    orderReceiptNote: string;
    printReceipt: string;
    whatsappOrderBtn: string;
    continueShopping: string;
    trackTitle: string;
    trackSub: string;
    trackRefPlaceholder: string;
    trackPhonePlaceholder: string;
    trackSubmit: string;
    orderStatuses: Record<OrderStatus, string>;

    // Info & Policies
    infoTitle: string;
    aboutTab: string;
    deliveryReturnsTab: string;
    privacyTab: string;
    faqsTab: string;
    openingHoursLabel: string;
    shopAddressLabel: string;
    contactDirectLabel: string;
  }
> = {
  en: {
    brandShort: 'Madina Fabrics & Stitch',
    navHome: 'Home',
    navCatalogue: 'Catalogue',
    navStitching: 'Custom Stitch',
    navTrack: 'Track Order',
    navInfo: 'Shop Info',
    navStaff: 'Staff',
    cartButton: 'Bag',
    topUtilityNote: 'Free Quetta pickup · Clear PKR pricing · Free delivery over',
    shopNow: 'Shop Fabrics',
    exploreStitching: 'Custom Stitching',
    backToCatalogue: 'Back to Catalogue',
    loadingStore: 'Loading fabrics and catalogue...',
    loadErrorTitle: 'Could not reach the shop server.',
    retry: 'Try Again',

    heroKicker: 'Quetta Gents Textile House & Bespoke Tailoring',
    trustCutToMeasure: 'Cut to Your Exact Measure',
    trustClearPkr: 'Transparent PKR Pricing',
    trustConfirmBeforeCut: 'Phone Confirmation Before Cutting',
    trustPickupAndDelivery: 'Quetta Pickup & Nationwide Delivery',
    featuredHeading: 'Featured Gents Fabrics & Tailored Wear',
    featuredSub: 'Selected seasonal suiting, ready-to-wear Shalwar Kameez, and made-to-measure stitching.',
    viewAllCatalogue: 'View Full Catalogue',
    categoriesHeading: 'Browse by Department',
    stitchingSpotlightKicker: 'Gents Bespoke Tailoring Desk',
    stitchingSpotlightTitle: 'Your measurements, verified before the scissors touch cloth.',
    stitchingSpotlightBody:
      'Choose your Shalwar Kameez, Kurta Pajama, or Waistcoat style, enter guided measurements in inches or centimetres, or pick a standard size. Stitching fees are shown separately from fabric costs.',
    stitchingSpotlightCta: 'Start Custom Stitch Order',

    catalogueHeading: 'Gents Fabric & Apparel Catalogue',
    catalogueSub: 'Filter by fabric type, price in PKR, availability, or search directly.',
    searchPlaceholder: 'Search cotton, boski, wash & wear, waistcoat...',
    filterAllTypes: 'All Items',
    filterFabric: 'Unstitched Fabric',
    filterReadymade: 'Ready-Made',
    filterStitching: 'Custom Stitching',
    filterAllCategories: 'All Categories',
    filterMaterial: 'Fabric / Material',
    filterAllMaterials: 'All Materials',
    filterInStockOnly: 'In Stock Only',
    maxPriceLabel: 'Max Price (PKR)',
    sortLabel: 'Sort',
    sortFeatured: 'Featured',
    sortPriceLow: 'Price: Low to High',
    sortPriceHigh: 'Price: High to Low',
    sortNewest: 'Newest First',
    resetFilters: 'Reset Filters',
    noProductsMatch: 'No fabrics or garments match your current filters.',
    newArrivalLabel: 'New Arrival',
    bestSellerLabel: 'Best Seller',
    saleLabel: 'Sale',

    inStock: 'In Stock',
    lowStock: 'Low Stock',
    outOfStock: 'Out of Stock',
    unitNames: {
      metre: 'metre',
      yard: 'yard',
      piece: 'piece',
      suit: 'suit',
    },
    selectColor: 'Select Colour / Option',
    selectSize: 'Select Size',
    quantityLabel: 'Quantity',
    minQtyHint: 'Minimum order',
    materialLabel: 'Material',
    leadTimeLabel: 'Dispatch / Tailoring Time',
    careNotesLabel: 'Fabric Care',
    fabricPriceLabel: 'Base Price',
    stitchingFeeLabel: 'Stitching Fee (shown separately)',
    addToCart: 'Add to Bag',
    addedToCart: 'Added to Bag',
    unavailableBtn: 'Currently Unavailable',
    askQuestionTitle: 'Ask About This Item',
    askQuestionSub: 'Send a quick question to our shop desk without leaving this product.',
    yourName: 'Your Name',
    yourPhone: 'Mobile / WhatsApp Number',
    yourQuestion: 'Your Question',
    sendQuestion: 'Send Question',
    questionSent: 'Question received. Our staff will reply on your mobile number shortly.',

    stitchingModeLabel: 'Sizing Option',
    modeStandardSize: 'Standard Size',
    modeCustomMeasure: 'Custom Measurements',
    garmentTypeLabel: 'Garment Type',
    styleOptionsHeading: 'Style & Finishing Preferences',
    collarOrNeckline: 'Collar / Neckline',
    sleeveStyle: 'Sleeve Style',
    trouserStyle: 'Shalwar / Trouser Cut',
    finishingStyle: 'Buttons / Piping / Lace',
    measurementUnitLabel: 'Measurement Unit',
    inches: 'Inches',
    cm: 'Centimetres',
    measurementsHeading: 'Required Measurements',
    measurementsNote: 'Measure over a well-fitting garment laid flat on a table.',
    tailoringNotesLabel: 'Special Tailoring Instructions (Optional)',
    tailoringNotesPlaceholder: 'e.g. Loose sleeves, hidden pocket inside kameez, soft collar buckram...',
    referencePhotoLabel: 'Reference Style Photo (Optional)',
    referencePhotoHint: 'Upload a small sketch or reference image (optional).',
    confirmMeasurementsLabel:
      'I confirm I entered these measurements carefully and understand shop staff will confirm with me before cutting fabric.',
    confirmMeasurementsError: 'Please tick the measurement confirmation box before adding to bag.',

    cartTitle: 'Your Shopping Bag',
    cartEmptyTitle: 'Your bag is currently empty',
    cartEmptyBody: 'Explore unstitched fabrics by the metre, ready-made wear, or custom stitching.',
    browseFabrics: 'Browse Catalogue',
    removeItem: 'Remove',
    subtotalLabel: 'Subtotal',
    deliveryEstimateLabel: 'Estimated Delivery',
    freeLabel: 'Free',
    totalLabel: 'Estimated Total',
    proceedToCheckout: 'Proceed to Guest Checkout',
    checkoutTitle: 'Guest Checkout',
    checkoutSub: 'No account needed. Complete your delivery & contact details below.',
    backToCart: 'Back to Bag',
    deliveryMethodLabel: 'Delivery or Pickup',
    homeDeliveryOption: 'Home / Courier Delivery',
    localPickupOption: 'Local Shop Pickup (Quetta)',
    fullNameLabel: 'Full Name',
    mobileLabel: 'Mobile Number',
    mobileHint: 'Format: 0321-3034757 or +923213034757',
    emailOptionalLabel: 'Email Address (Optional)',
    cityLabel: 'City',
    fullAddressLabel: 'Full Delivery Address',
    preferredContactLabel: 'Preferred Contact Method',
    contactWhatsapp: 'WhatsApp',
    contactPhone: 'Phone Call',
    contactSms: 'SMS',
    orderNotesLabel: 'Order Notes (Optional)',
    orderNotesPlaceholder: 'Landmark, preferred delivery timing, or stitching call preference...',
    paymentMethodHeading: 'Payment Method',
    paymentCod: 'Cash on Delivery (COD)',
    paymentCodDesc: 'Pay in cash when your parcel arrives.',
    paymentBank: 'Bank Transfer (Manual Verification)',
    paymentWallet: 'JazzCash / Easypaisa Mobile Wallet',
    paymentRefNoteLabel: 'Transfer Reference / Transaction ID (Optional)',
    paymentRefPlaceholder: 'e.g. TID 84920194 or sender account name',
    paymentVerificationDisclaimer:
      'Online bank & wallet transfers are verified manually by our shop manager. Your order is not marked paid until confirmed.',
    priceChangedNotice:
      'Store prices or stock changed since you added items. Please review the updated server-verified total below.',
    placeOrderBtn: 'Place Order',
    placingOrder: 'Confirming Order...',

    orderConfirmedTitle: 'Thank you — Your Order is Received',
    orderRefLabel: 'Order Reference Number',
    orderReceiptNote:
      'Save this reference number along with your mobile number to check live updates anytime.',
    printReceipt: 'Print Receipt',
    whatsappOrderBtn: 'Share Order on WhatsApp',
    continueShopping: 'Continue Shopping',
    trackTitle: 'Track Your Order',
    trackSub: 'Enter your order reference and the mobile number used at checkout.',
    trackRefPlaceholder: 'e.g. MFS-2026-1001',
    trackPhonePlaceholder: 'e.g. 0321-3034757',
    trackSubmit: 'Check Status',
    orderStatuses: {
      new: 'New Order',
      awaiting_confirmation: 'Awaiting Confirmation',
      confirmed: 'Confirmed',
      preparing_stitching: 'Preparing / Stitching',
      ready_dispatched: 'Ready / Dispatched',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
      refunded_returned: 'Refunded / Returned',
    },

    infoTitle: 'About Madina Fabrics & Shop Policies',
    aboutTab: 'About & Contact',
    deliveryReturnsTab: 'Delivery & Returns',
    privacyTab: 'Privacy Notice',
    faqsTab: 'FAQs',
    openingHoursLabel: 'Opening Hours',
    shopAddressLabel: 'Shop Address',
    contactDirectLabel: 'Direct Contact',
  },
  ur: {
    brandShort: 'Madina Fabrics & Stitch',
    navHome: 'Ghar',
    navCatalogue: 'Kapray',
    navStitching: 'Custom Silai',
    navTrack: 'Order Track',
    navInfo: 'Maloomat',
    navStaff: 'Staff',
    cartButton: 'Thela',
    topUtilityNote: 'Quetta pickup muft · Saaf PKR qeematein · Muft delivery shuru az',
    shopNow: 'Abhi Khareedein',
    exploreStitching: 'Custom Silai',
    backToCatalogue: 'Catalogue par Wapis',
    loadingStore: 'Kapray aur catalogue load ho raha hai...',
    loadErrorTitle: 'Dukaan ke server se rabta nahi ho saka.',
    retry: 'Dobara Koshish Karein',

    heroKicker: 'Quetta Gents Textile House aur Custom Tailoring',
    trustCutToMeasure: 'Aap ke Sahi Naap par Katai',
    trustClearPkr: 'Saaf PKR Qeematein',
    trustConfirmBeforeCut: 'Katne se Pehle Phone Tasdeeq',
    trustPickupAndDelivery: 'Quetta Pickup aur Pooray Pakistan Delivery',
    featuredHeading: 'Chuninda Mardana Kapray aur Tayyar Libaas',
    featuredSub: 'Mausam ke behtareen mardana kapray, tayyar Shalwar Kameez aur aap ke naap par silai.',
    viewAllCatalogue: 'Poora Catalogue Dekhein',
    categoriesHeading: 'Categories ke Mutabiq Dekhein',
    stitchingSpotlightKicker: 'Mardana Bespoke Tailoring Desk',
    stitchingSpotlightTitle: 'Qainchi chalne se pehle aap ka naap tasdeeq kiya jata hai.',
    stitchingSpotlightBody:
      'Apna pasandeeda Shalwar Kameez, Kurta Pajama ya Waistcoat style chunein, inches ya cm mein asaan hidayat ke saath naap darj karein, ya standard size lein. Silai ki fee kapray ki qeemat se alag aur saaf dikhayi jati hai.',
    stitchingSpotlightCta: 'Custom Silai Order Shuru Karein',

    catalogueHeading: 'Mardana Kapray aur Silai Catalogue',
    catalogueSub: 'Kapray ki qisam, PKR qeemat, stock ya search ke zariye aasani se dhoondhein.',
    searchPlaceholder: 'Cotton, boski, wash & wear, waistcoat talash karein...',
    filterAllTypes: 'Sab Items',
    filterFabric: 'Unstitched Kapra',
    filterReadymade: 'Ready-Made',
    filterStitching: 'Custom Silai',
    filterAllCategories: 'Tamam Categories',
    filterMaterial: 'Kapray ki Qisam',
    filterAllMaterials: 'Tamam Qismein',
    filterInStockOnly: 'Sirf Maujood Stock',
    maxPriceLabel: 'Ziyada se Ziyada Qeemat (PKR)',
    sortLabel: 'Tarteeb',
    sortFeatured: 'Khaas Items',
    sortPriceLow: 'Qeemat: Kam se Ziyada',
    sortPriceHigh: 'Qeemat: Ziyada se Kam',
    sortNewest: 'Naye Items Pehle',
    resetFilters: 'Filters Saaf Karein',
    noProductsMatch: 'Aap ke chune hue filters se koi item nahi mila.',
    newArrivalLabel: 'Naya Item',
    bestSellerLabel: 'Mashhoor',
    saleLabel: 'Sale',

    inStock: 'Stock Maujood',
    lowStock: 'Kam Stock',
    outOfStock: 'Stock Khatam',
    unitNames: {
      metre: 'metre',
      yard: 'yard',
      piece: 'piece',
      suit: 'suit',
    },
    selectColor: 'Rang / Option Chunein',
    selectSize: 'Size Chunein',
    quantityLabel: 'Miqdar (Quantity)',
    minQtyHint: 'Kam az kam order',
    materialLabel: 'Material',
    leadTimeLabel: 'Tayyari / Bhejne ka Waqt',
    careNotesLabel: 'Kapray ki Dekh-Bhaal',
    fabricPriceLabel: 'Asal Qeemat',
    stitchingFeeLabel: 'Silai ki Fee (Alag darj)',
    addToCart: 'Thelay mein Dalein',
    addedToCart: 'Thelay mein Shamil Ho Gaya',
    unavailableBtn: 'Filhaal Dastiyab Nahi',
    askQuestionTitle: 'Is Item ke Baare mein Sawal Puchein',
    askQuestionSub: 'Page chhore baghair dukaan ko apna sawal bhejein.',
    yourName: 'Aap ka Naam',
    yourPhone: 'Mobile / WhatsApp Number',
    yourQuestion: 'Aap ka Sawal',
    sendQuestion: 'Sawal Bhejein',
    questionSent: 'Aap ka sawal mil gaya hai. Hamara staff jald aap ke number par rabta karega.',

    stitchingModeLabel: 'Naap ka Tareeqa',
    modeStandardSize: 'Standard Size',
    modeCustomMeasure: 'Apna Naap Likhein',
    garmentTypeLabel: 'Libaas ki Qisam',
    styleOptionsHeading: 'Design aur Finishing ki Pasand',
    collarOrNeckline: 'Collar / Gala',
    sleeveStyle: 'Aasteen (Sleeve)',
    trouserStyle: 'Shalwar / Trouser',
    finishingStyle: 'Buttons / Piping / Lace',
    measurementUnitLabel: 'Naap ka Unit',
    inches: 'Inches',
    cm: 'Centimetres',
    measurementsHeading: 'Zaroori Naap',
    measurementsNote: 'Kisi achi fitting wale kapray ko seedha bicha kar naap lein.',
    tailoringNotesLabel: 'Silai ki Khaas Hidayat (Optional)',
    tailoringNotesPlaceholder: 'Maslan: Aasteen thori khuli rakhein, kameez mein andar jeb lagayein...',
    referencePhotoLabel: 'Design ki Tasveer (Optional)',
    referencePhotoHint: 'Agar koi design dikhana ho to tasveer lagayein (zaroori nahi).',
    confirmMeasurementsLabel:
      'Mein tasdeeq karta/karti hoon ke naap dhyan se darj kiya hai aur dukaan ka staff kapra katne se pehle mujh se rabta kar ke confirm karega.',
    confirmMeasurementsError: 'Thelay mein dalne se pehle naap ki tasdeeq wala box check karein.',

    cartTitle: 'Aap ka Shopping Thela',
    cartEmptyTitle: 'Aap ka thela abhi khaali hai',
    cartEmptyBody: 'Metre ke hisaab se kapray, ready-made libaas ya custom silai dekhein.',
    browseFabrics: 'Kapray Dekhein',
    removeItem: 'Hatayein',
    subtotalLabel: 'Subtotal',
    deliveryEstimateLabel: 'Delivery ka Andaza',
    freeLabel: 'Muft',
    totalLabel: 'Kul Andazati Raqam',
    proceedToCheckout: 'Bina Account Checkout Karein',
    checkoutTitle: 'Guest Checkout',
    checkoutSub: 'Account banane ki zaroorat nahi. Neeche apna address aur rabta likhein.',
    backToCart: 'Thelay par Wapis',
    deliveryMethodLabel: 'Delivery ya Dukaan se Pickup',
    homeDeliveryOption: 'Ghar par Delivery (Courier)',
    localPickupOption: 'Dukaan se Khud Pickup (Quetta)',
    fullNameLabel: 'Poora Naam',
    mobileLabel: 'Mobile Number',
    mobileHint: 'Misal: 0321-3034757 ya +923213034757',
    emailOptionalLabel: 'Email Address (Zaroori Nahi)',
    cityLabel: 'Shehar',
    fullAddressLabel: 'Poora Delivery Address',
    preferredContactLabel: 'Rabtay ka Pasandeeda Tareeqa',
    contactWhatsapp: 'WhatsApp',
    contactPhone: 'Phone Call',
    contactSms: 'SMS',
    orderNotesLabel: 'Order Note (Optional)',
    orderNotesPlaceholder: 'Qareebi nishani, delivery ka waqt ya silai ke liye call ka waqt...',
    paymentMethodHeading: 'Adaigi (Payment) ka Tareeqa',
    paymentCod: 'Cash on Delivery (COD)',
    paymentCodDesc: 'Parcel milne par naqd raqam ada karein.',
    paymentBank: 'Bank Transfer (Manual Tasdeeq)',
    paymentWallet: 'JazzCash / Easypaisa Mobile Wallet',
    paymentRefNoteLabel: 'Transaction ID / Hawala Number (Optional)',
    paymentRefPlaceholder: 'Misal: TID 84920194 ya bhejne wale ka naam',
    paymentVerificationDisclaimer:
      'Bank aur mobile wallet payments dukaan ka manager manually check karta hai. Tasdeeq se pehle payment paid nahi dikhayi jati.',
    priceChangedNotice:
      'Server par tazatarin qeemat ya stock ke mutabiq raqam update hui hai. Final submit se pehle naya total check kar lein.',
    placeOrderBtn: 'Order Bhejein',
    placingOrder: 'Order Bheja Ja Raha Hai...',

    orderConfirmedTitle: 'Shukriya — Aap ka Order Mosool Ho Gaya',
    orderRefLabel: 'Order Reference Number',
    orderReceiptNote:
      'Yeh reference number aur apna mobile number mehfooz rakhein taake kisi bhi waqt status dekh sakein.',
    printReceipt: 'Receipt Print Karein',
    whatsappOrderBtn: 'WhatsApp par Order Bhejein',
    continueShopping: 'Mazeed Kharidaari Karein',
    trackTitle: 'Apna Order Track Karein',
    trackSub: 'Order ka reference number aur checkout wala mobile number darj karein.',
    trackRefPlaceholder: 'Misal: MFS-2026-1001',
    trackPhonePlaceholder: 'Misal: 0321-3034757',
    trackSubmit: 'Status Dekhein',
    orderStatuses: {
      new: 'Naya Order',
      awaiting_confirmation: 'Tasdeeq ka Muntazir',
      confirmed: 'Confirm Ho Gaya',
      preparing_stitching: 'Tayyar / Silai Ho Raha Hai',
      ready_dispatched: 'Tayyar / Bhej Diya Gaya',
      delivered: 'Deliver Ho Gaya',
      cancelled: 'Cancel Ho Gaya',
      refunded_returned: 'Wapas / Refund',
    },

    infoTitle: 'Madina Fabrics ke Baare mein aur Policies',
    aboutTab: 'Taaruf aur Rabta',
    deliveryReturnsTab: 'Delivery aur Wapsi',
    privacyTab: 'Raazdari (Privacy)',
    faqsTab: 'Aam Sawalat (FAQs)',
    openingHoursLabel: 'Khulne ke Auqat',
    shopAddressLabel: 'Dukaan ka Pata',
    contactDirectLabel: 'Barah-e-Rast Rabta',
  },
};
