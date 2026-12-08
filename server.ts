import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import type { Order, OrderStatus, PaymentMethod, Product, StaffAccount } from './src/types';
import {
  buildValidatedOrderItems,
  computeDeliveryFee,
  readStore,
  writeStore,
} from './server/store';
import {
  AuthenticatedRequest,
  createSession,
  getMasterPasscode,
  getSessionFromRequest,
  hashPassword,
  isSetupNeeded,
  requireOwner,
  requireStaff,
  revokeSession,
  verifyPassword,
} from './server/auth';

const ALLOWED_ORDER_STATUSES: OrderStatus[] = [
  'new',
  'awaiting_confirmation',
  'confirmed',
  'preparing_stitching',
  'ready_dispatched',
  'delivered',
  'cancelled',
  'refunded_returned',
];

function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

function isValidPakistaniPhone(phone: string): boolean {
  const digits = normalizePhoneDigits(phone);
  return digits.length >= 10 && digits.length <= 15;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Public Storefront Data
  app.get('/api/storefront', (_req, res) => {
    const store = readStore();
    res.json({
      categories: store.categories.filter((c) => !c.archived),
      products: store.products.filter((p) => !p.archived),
      settings: store.settings,
    });
  });

  // Server-Side Cart Price, Stock & Delivery Quote
  app.post('/api/cart/quote', (req, res) => {
    const store = readStore();
    const { items = [], city = '', deliveryMethod = 'delivery' } = req.body || {};
    if (!Array.isArray(items)) {
      res.status(400).json({ error: 'Invalid cart items.' });
      return;
    }

    const validated = buildValidatedOrderItems(items, store.products);
    const deliveryFeePkr = computeDeliveryFee(
      store.settings,
      validated.subtotalPkr,
      String(city || ''),
      deliveryMethod === 'pickup' ? 'pickup' : 'delivery'
    );
    const totalPkr = validated.subtotalPkr + deliveryFeePkr;

    res.json({
      items: validated.items,
      subtotalPkr: validated.subtotalPkr,
      deliveryFeePkr,
      totalPkr,
      warnings: validated.warnings,
      warningsUr: validated.warningsUr,
      unavailableProductIds: validated.unavailableProductIds,
    });
  });

  // Place Guest Order (Server-Authoritative Pricing & Stock Check)
  app.post('/api/orders', (req, res) => {
    const store = readStore();
    const { customer, items, paymentMethod, paymentReferenceNote, expectedTotalPkr } = req.body || {};

    if (!customer || typeof customer !== 'object') {
      res.status(400).json({ error: 'Customer details are required.' });
      return;
    }

    const name = String(customer.name || '').trim();
    const phone = String(customer.phone || '').trim();
    const city = String(customer.city || '').trim();
    const address = String(customer.address || '').trim();
    const deliveryMethod = customer.deliveryMethod === 'pickup' ? 'pickup' : 'delivery';
    const preferredContact = ['whatsapp', 'phone', 'sms'].includes(customer.preferredContact)
      ? customer.preferredContact
      : 'whatsapp';

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!isValidPakistaniPhone(phone)) {
      res.status(400).json({ error: 'Please enter a valid mobile number (e.g. 0300-1234567).' });
      return;
    }
    if (deliveryMethod === 'delivery' && (!city || address.length < 5)) {
      res.status(400).json({ error: 'City and full delivery address are required for delivery.' });
      return;
    }
    if (deliveryMethod === 'pickup' && !store.settings.localPickupEnabled) {
      res.status(400).json({ error: 'Local pickup is currently unavailable.' });
      return;
    }
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Your cart is empty.' });
      return;
    }

    const method: PaymentMethod = ['cod', 'bank_transfer', 'mobile_wallet'].includes(paymentMethod)
      ? paymentMethod
      : 'cod';
    if (method === 'cod' && !store.settings.paymentMethods.codEnabled) {
      res.status(400).json({ error: 'Cash on Delivery is currently disabled.' });
      return;
    }
    if (method === 'bank_transfer' && !store.settings.paymentMethods.bankEnabled) {
      res.status(400).json({ error: 'Bank transfer is currently disabled.' });
      return;
    }
    if (method === 'mobile_wallet' && !store.settings.paymentMethods.walletEnabled) {
      res.status(400).json({ error: 'Mobile wallet payment is currently disabled.' });
      return;
    }

    // Validate custom stitching measurements confirmation if present
    for (const rawItem of items) {
      if (rawItem.measurements && rawItem.measurements.mode === 'custom_measure') {
        if (!rawItem.measurements.confirmedAccurate) {
          res.status(400).json({
            error: 'Please confirm that your custom stitching measurements were entered carefully.',
          });
          return;
        }
      }
    }

    const validated = buildValidatedOrderItems(items, store.products);
    if (validated.items.length === 0 || validated.unavailableProductIds.length > 0) {
      res.status(409).json({
        error: validated.warnings[0] || 'One or more items in your cart are unavailable.',
        code: 'CART_UPDATED',
        quote: validated,
      });
      return;
    }

    const deliveryFeePkr = computeDeliveryFee(
      store.settings,
      validated.subtotalPkr,
      city || 'Quetta',
      deliveryMethod
    );
    const totalPkr = validated.subtotalPkr + deliveryFeePkr;

    // If client expected total differs (e.g. price changed while item sat in cart), require acknowledgement
    if (typeof expectedTotalPkr === 'number' && Math.abs(expectedTotalPkr - totalPkr) > 1) {
      res.status(409).json({
        error: `Order total changed to Rs. ${totalPkr.toLocaleString('en-PK')} based on latest store prices or stock. Please review and submit again.`,
        code: 'PRICE_CHANGED',
        quote: {
          items: validated.items,
          subtotalPkr: validated.subtotalPkr,
          deliveryFeePkr,
          totalPkr,
          warnings: validated.warnings,
          warningsUr: validated.warningsUr,
          unavailableProductIds: [],
        },
      });
      return;
    }

    // Deduct stock atomically
    for (const line of validated.items) {
      const prod = store.products.find((p) => p.id === line.productId);
      if (prod) {
        prod.stock = Math.max(0, Number((prod.stock - line.quantity).toFixed(2)));
      }
    }

    const nowIso = new Date().toISOString();
    const seq = store.nextOrderSeq || 1001;
    store.nextOrderSeq = seq + 1;
    const reference = `MFS-${new Date().getFullYear()}-${seq}`;
    const initialStatus: OrderStatus =
      method === 'cod' ? 'new' : 'awaiting_confirmation';

    const order: Order = {
      id: crypto.randomUUID(),
      reference,
      createdAt: nowIso,
      status: initialStatus,
      statusHistory: [
        {
          status: initialStatus,
          note:
            method === 'cod'
              ? 'Order placed with Cash on Delivery.'
              : 'Order placed; awaiting manual payment verification.',
          updatedBy: 'Customer Checkout',
          timestamp: nowIso,
        },
      ],
      customer: {
        name,
        phone,
        email: customer.email ? String(customer.email).trim() : undefined,
        city: deliveryMethod === 'pickup' ? 'Quetta (Pickup)' : city,
        address:
          deliveryMethod === 'pickup'
            ? store.settings.addressEn
            : address,
        preferredContact,
        deliveryMethod,
        notes: customer.notes ? String(customer.notes).trim() : undefined,
      },
      items: validated.items,
      subtotalPkr: validated.subtotalPkr,
      deliveryFeePkr,
      discountPkr: 0,
      totalPkr,
      payment: {
        method,
        status: method === 'cod' ? 'pending' : 'awaiting_verification',
        referenceNote: paymentReferenceNote ? String(paymentReferenceNote).trim() : undefined,
      },
      internalNotes: [],
    };

    store.orders.unshift(order);
    writeStore(store);

    res.status(201).json({ order });
  });

  // Customer Order Status Lookup (requires matching reference AND phone last digits for privacy)
  app.get('/api/orders/track', (req, res) => {
    const reference = String(req.query.reference || '').trim().toUpperCase();
    const phone = normalizePhoneDigits(String(req.query.phone || ''));
    if (!reference || phone.length < 7) {
      res.status(400).json({ error: 'Enter both your order reference and mobile number.' });
      return;
    }

    const store = readStore();
    const order = store.orders.find((o) => {
      const orderDigits = normalizePhoneDigits(o.customer.phone);
      return (
        o.reference.toUpperCase() === reference &&
        orderDigits.slice(-7) === phone.slice(-7)
      );
    });

    if (!order) {
      res.status(404).json({ error: 'No matching order found. Please check your reference and phone number.' });
      return;
    }

    res.json({
      order: {
        reference: order.reference,
        createdAt: order.createdAt,
        status: order.status,
        statusHistory: order.statusHistory.map((h) => ({
          status: h.status,
          timestamp: h.timestamp,
        })),
        items: order.items,
        subtotalPkr: order.subtotalPkr,
        deliveryFeePkr: order.deliveryFeePkr,
        totalPkr: order.totalPkr,
        payment: order.payment,
        customer: {
          name: order.customer.name,
          city: order.customer.city,
          deliveryMethod: order.customer.deliveryMethod,
        },
      },
    });
  });

  // Submit Product Question Without Leaving Item
  app.post('/api/questions', (req, res) => {
    const store = readStore();
    const { productId, customerName, phone, question } = req.body || {};
    const product = store.products.find((p) => p.id === productId);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const cleanName = String(customerName || '').trim();
    const cleanPhone = String(phone || '').trim();
    const cleanQuestion = String(question || '').trim();
    if (cleanName.length < 2 || !isValidPakistaniPhone(cleanPhone) || cleanQuestion.length < 5) {
      res.status(400).json({ error: 'Please provide your name, valid phone number, and question.' });
      return;
    }
    store.questions.unshift({
      id: crypto.randomUUID(),
      productId: product.id,
      productName: product.name,
      customerName: cleanName,
      phone: cleanPhone,
      question: cleanQuestion,
      createdAt: new Date().toISOString(),
      answered: false,
    });
    writeStore(store);
    res.status(201).json({ ok: true });
  });

  // ---- Staff Auth & First-Run Owner Setup ----

  app.get('/api/admin/status', (req, res) => {
    const session = getSessionFromRequest(req);
    res.json({
      needsSetup: isSetupNeeded(),
      hasMasterPasscode: getMasterPasscode().length > 0,
      session: session
        ? {
            username: session.username,
            displayName: session.displayName,
            role: session.role,
          }
        : null,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    if (!isSetupNeeded()) {
      res.status(403).json({ error: 'Owner account is already configured.' });
      return;
    }
    const { displayName, username, password } = req.body || {};
    const cleanUsername = String(username || 'owner').trim().toLowerCase();
    const cleanDisplayName = String(displayName || 'Shop Owner').trim();
    const cleanPassword = String(password || '');

    if (cleanUsername.length < 3 || cleanPassword.length < 6) {
      res.status(400).json({ error: 'Username (min 3 chars) and password (min 6 chars) are required.' });
      return;
    }

    const store = readStore();
    const { salt, hash } = hashPassword(cleanPassword);
    const owner: StaffAccount = {
      id: crypto.randomUUID(),
      username: cleanUsername,
      displayName: cleanDisplayName,
      role: 'owner',
      salt,
      passwordHash: hash,
      createdAt: new Date().toISOString(),
      active: true,
    };
    store.staff.push(owner);
    writeStore(store);

    const session = createSession(owner);
    res.status(201).json({
      token: session.token,
      user: {
        username: session.username,
        displayName: session.displayName,
        role: session.role,
      },
    });
  });

  app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body || {};
    const cleanUsername = String(username || '').trim().toLowerCase();
    const cleanPassword = String(password || '');

    if (!cleanPassword) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    // Check env master passcode override first
    const master = getMasterPasscode();
    if (master.length > 0 && cleanPassword === master && (cleanUsername === 'owner' || cleanUsername === 'admin' || !cleanUsername)) {
      const session = createSession({
        id: 'env-owner',
        username: 'owner',
        displayName: 'Shop Owner',
        role: 'owner',
      });
      res.json({
        token: session.token,
        user: {
          username: session.username,
          displayName: session.displayName,
          role: session.role,
        },
      });
      return;
    }

    const store = readStore();
    const account = store.staff.find(
      (s) => s.active && s.username.toLowerCase() === cleanUsername
    );
    if (!account || !verifyPassword(cleanPassword, account.salt, account.passwordHash)) {
      res.status(401).json({ error: 'Invalid staff username or password.' });
      return;
    }

    const session = createSession(account);
    res.json({
      token: session.token,
      user: {
        username: session.username,
        displayName: session.displayName,
        role: session.role,
      },
    });
  });

  app.post('/api/admin/logout', (req, res) => {
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
      revokeSession(authHeader.slice(7).trim());
    }
    res.json({ ok: true });
  });

  // ---- Protected Admin Operations ----

  app.get('/api/admin/dashboard', requireStaff, (req: AuthenticatedRequest, res) => {
    const store = readStore();
    const isOwner = req.staffSession?.role === 'owner';
    res.json({
      categories: store.categories,
      products: store.products,
      orders: store.orders,
      questions: store.questions,
      settings: store.settings,
      staff: isOwner
        ? store.staff.map((s) => ({
            id: s.id,
            username: s.username,
            displayName: s.displayName,
            role: s.role,
            active: s.active,
            createdAt: s.createdAt,
          }))
        : [],
    });
  });

  // Update Order Status, Payment Verification, or Internal Notes (Owner & Staff)
  app.patch('/api/admin/orders/:id', requireStaff, (req: AuthenticatedRequest, res) => {
    const store = readStore();
    const order = store.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const { status, statusNote, paymentStatus, internalNote } = req.body || {};
    const actor = req.staffSession?.displayName || 'Staff';
    const nowIso = new Date().toISOString();

    if (status && ALLOWED_ORDER_STATUSES.includes(status) && status !== order.status) {
      order.status = status;
      order.statusHistory.push({
        status,
        note: statusNote ? String(statusNote).trim() : undefined,
        updatedBy: actor,
        timestamp: nowIso,
      });
    }

    if (
      paymentStatus &&
      ['pending', 'awaiting_verification', 'verified'].includes(paymentStatus)
    ) {
      order.payment.status = paymentStatus;
    }

    if (internalNote && String(internalNote).trim()) {
      order.internalNotes.unshift({
        note: String(internalNote).trim(),
        author: actor,
        timestamp: nowIso,
      });
    }

    writeStore(store);
    res.json({ order });
  });

  // Categories CRUD (Owner Only)
  app.post('/api/admin/categories', requireOwner, (req, res) => {
    const store = readStore();
    const { nameEn, nameUr, descriptionEn, descriptionUr } = req.body || {};
    if (!nameEn || !String(nameEn).trim()) {
      res.status(400).json({ error: 'Category English name is required.' });
      return;
    }
    const cat = {
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
      nameEn: String(nameEn).trim(),
      nameUr: String(nameUr || nameEn).trim(),
      descriptionEn: String(descriptionEn || '').trim(),
      descriptionUr: String(descriptionUr || '').trim(),
      archived: false,
    };
    store.categories.push(cat);
    writeStore(store);
    res.status(201).json({ category: cat });
  });

  app.put('/api/admin/categories/:id', requireOwner, (req, res) => {
    const store = readStore();
    const cat = store.categories.find((c) => c.id === req.params.id);
    if (!cat) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    const { nameEn, nameUr, descriptionEn, descriptionUr, archived } = req.body || {};
    if (nameEn !== undefined) cat.nameEn = String(nameEn).trim();
    if (nameUr !== undefined) cat.nameUr = String(nameUr).trim();
    if (descriptionEn !== undefined) cat.descriptionEn = String(descriptionEn).trim();
    if (descriptionUr !== undefined) cat.descriptionUr = String(descriptionUr).trim();
    if (archived !== undefined) cat.archived = Boolean(archived);
    writeStore(store);
    res.json({ category: cat });
  });

  // Products CRUD (Owner Only)
  app.post('/api/admin/products', requireOwner, (req, res) => {
    const store = readStore();
    const b = req.body || {};
    if (!b.name || !b.categoryId || !b.pricePkr) {
      res.status(400).json({ error: 'Product name, category, and PKR price are required.' });
      return;
    }
    const product: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      sku: String(b.sku || `MFS-${Math.floor(100 + Math.random() * 900)}`).trim(),
      name: String(b.name).trim(),
      categoryId: String(b.categoryId),
      type: ['fabric', 'readymade', 'stitching'].includes(b.type) ? b.type : 'fabric',
      descriptionEn: String(b.descriptionEn || '').trim(),
      descriptionUr: String(b.descriptionUr || '').trim(),
      material: String(b.material || 'Cotton').trim(),
      unit: ['metre', 'yard', 'piece', 'suit'].includes(b.unit) ? b.unit : 'metre',
      pricePkr: Math.max(1, Math.round(Number(b.pricePkr))),
      salePricePkr: b.salePricePkr ? Math.round(Number(b.salePricePkr)) : null,
      saleStartDate: b.saleStartDate || null,
      saleEndDate: b.saleEndDate || null,
      minQty: Math.max(0.5, Number(b.minQty || 1)),
      qtyStep: Math.max(0.5, Number(b.qtyStep || 0.5)),
      stock: Math.max(0, Number(b.stock ?? 10)),
      lowStockThreshold: Math.max(1, Number(b.lowStockThreshold ?? 5)),
      leadTimeEn: String(b.leadTimeEn || 'Dispatches within 24 hours').trim(),
      leadTimeUr: String(b.leadTimeUr || '24 ghantay mein dispatch').trim(),
      colors: Array.isArray(b.colors) && b.colors.length > 0 ? b.colors : [{ name: 'Classic Navy', hex: '#0F2744' }],
      sizes: Array.isArray(b.sizes) ? b.sizes : [],
      garmentKind: b.garmentKind || undefined,
      stitchingFeePkr: b.stitchingFeePkr ? Math.round(Number(b.stitchingFeePkr)) : 0,
      careNotesEn: String(b.careNotesEn || '').trim(),
      careNotesUr: String(b.careNotesUr || '').trim(),
      images:
        Array.isArray(b.images) && b.images.length > 0
          ? b.images
          : ['/src/assets/images/fabric_egyptian_cotton_1796657303348.jpg'],
      featured: Boolean(b.featured),
      newArrival: Boolean(b.newArrival),
      bestSeller: Boolean(b.bestSeller),
      archived: false,
      createdAt: new Date().toISOString(),
    };
    store.products.unshift(product);
    writeStore(store);
    res.status(201).json({ product });
  });

  app.put('/api/admin/products/:id', requireOwner, (req, res) => {
    const store = readStore();
    const idx = store.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const existing = store.products[idx];
    const b = req.body || {};
    const updated: Product = {
      ...existing,
      sku: b.sku !== undefined ? String(b.sku).trim() : existing.sku,
      name: b.name !== undefined ? String(b.name).trim() : existing.name,
      categoryId: b.categoryId !== undefined ? String(b.categoryId) : existing.categoryId,
      type: ['fabric', 'readymade', 'stitching'].includes(b.type) ? b.type : existing.type,
      descriptionEn: b.descriptionEn !== undefined ? String(b.descriptionEn).trim() : existing.descriptionEn,
      descriptionUr: b.descriptionUr !== undefined ? String(b.descriptionUr).trim() : existing.descriptionUr,
      material: b.material !== undefined ? String(b.material).trim() : existing.material,
      unit: ['metre', 'yard', 'piece', 'suit'].includes(b.unit) ? b.unit : existing.unit,
      pricePkr: b.pricePkr !== undefined ? Math.max(1, Math.round(Number(b.pricePkr))) : existing.pricePkr,
      salePricePkr: b.salePricePkr !== undefined ? (b.salePricePkr ? Math.round(Number(b.salePricePkr)) : null) : existing.salePricePkr,
      saleStartDate: b.saleStartDate !== undefined ? (b.saleStartDate || null) : existing.saleStartDate,
      saleEndDate: b.saleEndDate !== undefined ? (b.saleEndDate || null) : existing.saleEndDate,
      minQty: b.minQty !== undefined ? Math.max(0.5, Number(b.minQty)) : existing.minQty,
      qtyStep: b.qtyStep !== undefined ? Math.max(0.5, Number(b.qtyStep)) : existing.qtyStep,
      stock: b.stock !== undefined ? Math.max(0, Number(b.stock)) : existing.stock,
      lowStockThreshold: b.lowStockThreshold !== undefined ? Math.max(1, Number(b.lowStockThreshold)) : existing.lowStockThreshold,
      leadTimeEn: b.leadTimeEn !== undefined ? String(b.leadTimeEn).trim() : existing.leadTimeEn,
      leadTimeUr: b.leadTimeUr !== undefined ? String(b.leadTimeUr).trim() : existing.leadTimeUr,
      colors: Array.isArray(b.colors) ? b.colors : existing.colors,
      sizes: Array.isArray(b.sizes) ? b.sizes : existing.sizes,
      garmentKind: b.garmentKind !== undefined ? b.garmentKind : existing.garmentKind,
      stitchingFeePkr: b.stitchingFeePkr !== undefined ? Math.round(Number(b.stitchingFeePkr || 0)) : existing.stitchingFeePkr,
      careNotesEn: b.careNotesEn !== undefined ? String(b.careNotesEn).trim() : existing.careNotesEn,
      careNotesUr: b.careNotesUr !== undefined ? String(b.careNotesUr).trim() : existing.careNotesUr,
      images: Array.isArray(b.images) && b.images.length > 0 ? b.images : existing.images,
      featured: b.featured !== undefined ? Boolean(b.featured) : existing.featured,
      newArrival: b.newArrival !== undefined ? Boolean(b.newArrival) : existing.newArrival,
      bestSeller: b.bestSeller !== undefined ? Boolean(b.bestSeller) : existing.bestSeller,
      archived: b.archived !== undefined ? Boolean(b.archived) : existing.archived,
    };
    store.products[idx] = updated;
    writeStore(store);
    res.json({ product: updated });
  });

  // Answer Customer Question (Owner & Staff)
  app.patch('/api/admin/questions/:id', requireStaff, (req, res) => {
    const store = readStore();
    const q = store.questions.find((item) => item.id === req.params.id);
    if (!q) {
      res.status(404).json({ error: 'Question not found.' });
      return;
    }
    q.answered = Boolean(req.body?.answered ?? true);
    if (req.body?.staffReply !== undefined) {
      q.staffReply = String(req.body.staffReply).trim();
    }
    writeStore(store);
    res.json({ question: q });
  });

  // Shop Settings (Owner Only)
  app.put('/api/admin/settings', requireOwner, (req, res) => {
    const store = readStore();
    const incoming = req.body || {};
    store.settings = {
      ...store.settings,
      ...incoming,
      paymentMethods: {
        ...store.settings.paymentMethods,
        ...(incoming.paymentMethods || {}),
      },
      cityDeliveryFees: Array.isArray(incoming.cityDeliveryFees)
        ? incoming.cityDeliveryFees
        : store.settings.cityDeliveryFees,
      faqs: Array.isArray(incoming.faqs) ? incoming.faqs : store.settings.faqs,
    };
    writeStore(store);
    res.json({ settings: store.settings });
  });

  // Create Order-Handling Staff Account (Owner Only)
  app.post('/api/admin/staff', requireOwner, (req, res) => {
    const store = readStore();
    const { username, displayName, password, role } = req.body || {};
    const cleanUsername = String(username || '').trim().toLowerCase();
    const cleanDisplayName = String(displayName || '').trim();
    const cleanPassword = String(password || '');
    if (cleanUsername.length < 3 || cleanDisplayName.length < 2 || cleanPassword.length < 6) {
      res.status(400).json({ error: 'Username, display name, and password (min 6 chars) are required.' });
      return;
    }
    if (store.staff.some((s) => s.username.toLowerCase() === cleanUsername)) {
      res.status(409).json({ error: 'Username already exists.' });
      return;
    }
    const { salt, hash } = hashPassword(cleanPassword);
    const staffUser: StaffAccount = {
      id: crypto.randomUUID(),
      username: cleanUsername,
      displayName: cleanDisplayName,
      role: role === 'owner' ? 'owner' : 'staff',
      salt,
      passwordHash: hash,
      createdAt: new Date().toISOString(),
      active: true,
    };
    store.staff.push(staffUser);
    writeStore(store);
    res.status(201).json({
      staff: {
        id: staffUser.id,
        username: staffUser.username,
        displayName: staffUser.displayName,
        role: staffUser.role,
        active: staffUser.active,
        createdAt: staffUser.createdAt,
      },
    });
  });

  app.patch('/api/admin/staff/:id', requireOwner, (req, res) => {
    const store = readStore();
    const staffUser = store.staff.find((s) => s.id === req.params.id);
    if (!staffUser) {
      res.status(404).json({ error: 'Staff member not found.' });
      return;
    }
    if (req.body?.active !== undefined) {
      staffUser.active = Boolean(req.body.active);
    }
    writeStore(store);
    res.json({ ok: true });
  });

  // Mount Vite dev middleware or static dist
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Madina Fabrics and Stitch running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
