import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  ClipboardList,
  Lock,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  Printer,
  Settings as SettingsIcon,
  Tag,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { COPY } from '../i18n';
import type {
  Category,
  GarmentKind,
  Language,
  Order,
  OrderStatus,
  Product,
  ProductQuestion,
  ProductType,
  ProductUnit,
  ShopSettings,
  StaffRole,
} from '../types';
import { formatPkr } from '../utils/format';

interface StaffSessionUser {
  username: string;
  displayName: string;
  role: StaffRole;
}

interface StaffMemberSummary {
  id: string;
  username: string;
  displayName: string;
  role: StaffRole;
  active: boolean;
  createdAt: string;
}

const STUDIO_GALLERY = [
  {
    label: 'Egyptian Cotton Bolts',
    url: '/src/assets/images/fabric_egyptian_cotton_1796657303348.jpg',
  },
  {
    label: 'Wash & Wear Suiting',
    url: '/src/assets/images/fabric_wash_n_wear_1796657303657.jpg',
  },
  {
    label: "Men's Navy Shalwar Kameez",
    url: '/src/assets/images/stitched_shalwar_kameez_1796657305978.jpg',
  },
  {
    label: 'Gents Fabric Atelier Stack',
    url: '/src/assets/images/hero_fabric_atelier_1796657302509.jpg',
  },
];

const ORDER_STATUS_LIST: OrderStatus[] = [
  'new',
  'awaiting_confirmation',
  'confirmed',
  'preparing_stitching',
  'ready_dispatched',
  'delivered',
  'cancelled',
  'refunded_returned',
];

export function AdminPortal({
  lang,
  onStoreUpdated,
}: {
  lang: Language;
  onStoreUpdated: () => void;
}) {
  const t = COPY[lang];

  // Auth token kept strictly in React memory (not localStorage/sessionStorage)
  const [token, setToken] = useState<string>('');
  const [user, setUser] = useState<StaffSessionUser | null>(null);
  const [needsSetup, setNeedsSetup] = useState<boolean>(false);
  const [hasMasterPasscode, setHasMasterPasscode] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string>('');

  // Setup / Login form inputs
  const [loginUsername, setLoginUsername] = useState('owner');
  const [loginDisplayName, setLoginDisplayName] = useState('Shop Owner');
  const [loginPassword, setLoginPassword] = useState('');

  // Dashboard data
  const [tab, setTab] = useState<'orders' | 'products' | 'categories' | 'questions' | 'settings'>(
    'orders'
  );
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [staffList, setStaffList] = useState<StaffMemberSummary[]>([]);
  const [dashError, setDashError] = useState('');
  const [saveFeedback, setSaveFeedback] = useState('');

  // Orders filter & selection
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [orderDateFilter, setOrderDateFilter] = useState<string>('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [statusNoteDraft, setStatusNoteDraft] = useState('');
  const [internalNoteDraft, setInternalNoteDraft] = useState('');

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [colorInput, setColorInput] = useState('');

  // Category creator state
  const [newCatEn, setNewCatEn] = useState('');
  const [newCatUr, setNewCatUr] = useState('');
  const [newCatDescEn, setNewCatDescEn] = useState('');

  // Staff creator state
  const [newStaffUsername, setNewStaffUsername] = useState('');
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffPass, setNewStaffPass] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<StaffRole>('staff');

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((data) => {
        setNeedsSetup(Boolean(data.needsSetup));
        setHasMasterPasscode(Boolean(data.hasMasterPasscode));
      })
      .catch(() => {})
      .finally(() => setAuthLoading(false));
  }, []);

  const fetchDashboard = async (activeToken: string) => {
    setDashError('');
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setDashError(data.error || 'Could not load dashboard.');
        if (res.status === 401) {
          setToken('');
          setUser(null);
        }
        return;
      }
      setCategories(data.categories || []);
      setProducts(data.products || []);
      setOrders(data.orders || []);
      setQuestions(data.questions || []);
      setSettings(data.settings || null);
      setStaffList(data.staff || []);
    } catch {
      setDashError('Network error loading dashboard.');
    }
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: loginDisplayName,
          username: loginUsername,
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Setup failed.');
        return;
      }
      setToken(data.token);
      setUser(data.user);
      setNeedsSetup(false);
      setLoginPassword('');
      fetchDashboard(data.token);
    } catch {
      setAuthError('Network error.');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: loginUsername,
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Login failed.');
        return;
      }
      setToken(data.token);
      setUser(data.user);
      setLoginPassword('');
      fetchDashboard(data.token);
    } catch {
      setAuthError('Network error.');
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken('');
    setUser(null);
  };

  const notifySaved = (msg: string) => {
    setSaveFeedback(msg);
    setTimeout(() => setSaveFeedback(''), 2500);
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (orderDateFilter && !o.createdAt.startsWith(orderDateFilter)) return false;
      if (orderSearch.trim()) {
        const q = orderSearch.trim().toLowerCase();
        const matchesRef = o.reference.toLowerCase().includes(q);
        const matchesName = o.customer.name.toLowerCase().includes(q);
        const matchesPhone = o.customer.phone.toLowerCase().includes(q);
        if (!matchesRef && !matchesName && !matchesPhone) return false;
      }
      return true;
    });
  }, [orders, orderStatusFilter, orderDateFilter, orderSearch]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || filteredOrders[0] || null,
    [orders, selectedOrderId, filteredOrders]
  );

  const lowStockProducts = useMemo(
    () => products.filter((p) => !p.archived && p.stock <= p.lowStockThreshold),
    [products]
  );

  const updateOrder = async (
    orderId: string,
    payload: {
      status?: OrderStatus;
      statusNote?: string;
      paymentStatus?: Order['payment']['status'];
      internalNote?: string;
    }
  ) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      setStatusNoteDraft('');
      setInternalNoteDraft('');
      notifySaved('Order updated.');
    }
  };

  const openNewProductForm = () => {
    setColorInput('Midnight Navy:#0F2744, Warm Ivory:#EDE6D6');
    setEditingProduct({
      sku: `MFS-${Math.floor(100 + Math.random() * 899)}`,
      name: '',
      categoryId: categories[0]?.id || 'cat-mens-fabrics',
      type: 'fabric',
      descriptionEn: '',
      descriptionUr: '',
      material: '100% Cotton',
      unit: 'metre',
      pricePkr: 1500,
      salePricePkr: null,
      saleStartDate: null,
      saleEndDate: null,
      minQty: 1,
      qtyStep: 0.5,
      stock: 20,
      lowStockThreshold: 5,
      leadTimeEn: 'Dispatches within 24 hours',
      leadTimeUr: '24 ghantay mein dispatch',
      sizes: [],
      stitchingFeePkr: 0,
      careNotesEn: '',
      careNotesUr: '',
      images: [STUDIO_GALLERY[0].url],
      featured: false,
      newArrival: true,
      bestSeller: false,
      archived: false,
    });
  };

  const openEditProduct = (p: Product) => {
    setColorInput(p.colors.map((c) => `${c.name}:${c.hex}`).join(', '));
    setEditingProduct({ ...p });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const parsedColors = colorInput
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [name, hex] = part.split(':').map((s) => s.trim());
        return { name: name || 'Classic', hex: hex || '#0F2744' };
      });

    const payload = {
      ...editingProduct,
      colors: parsedColors.length > 0 ? parsedColors : [{ name: 'Classic Navy', hex: '#0F2744' }],
    };

    const isUpdate = Boolean(editingProduct.id);
    const url = isUpdate ? `/api/admin/products/${editingProduct.id}` : '/api/admin/products';
    const res = await fetch(url, {
      method: isUpdate ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      await fetchDashboard(token);
      onStoreUpdated();
      setEditingProduct(null);
      notifySaved(isUpdate ? 'Product saved.' : 'Product created.');
    }
  };

  const toggleArchiveProduct = async (p: Product) => {
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ archived: !p.archived }),
    });
    if (res.ok) {
      await fetchDashboard(token);
      onStoreUpdated();
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        nameEn: newCatEn,
        nameUr: newCatUr || newCatEn,
        descriptionEn: newCatDescEn,
        descriptionUr: newCatDescEn,
      }),
    });
    if (res.ok) {
      setNewCatEn('');
      setNewCatUr('');
      setNewCatDescEn('');
      await fetchDashboard(token);
      onStoreUpdated();
      notifySaved('Category added.');
    }
  };

  const toggleArchiveCategory = async (c: Category) => {
    await fetch(`/api/admin/categories/${c.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ archived: !c.archived }),
    });
    await fetchDashboard(token);
    onStoreUpdated();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      onStoreUpdated();
      notifySaved('Shop settings saved.');
    }
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/staff', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        username: newStaffUsername,
        displayName: newStaffName,
        password: newStaffPass,
        role: newStaffRole,
      }),
    });
    if (res.ok) {
      setNewStaffUsername('');
      setNewStaffName('');
      setNewStaffPass('');
      await fetchDashboard(token);
      notifySaved('Staff account created.');
    }
  };

  const handleAnswerQuestion = async (id: string, staffReply: string) => {
    const res = await fetch(`/api/admin/questions/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ answered: true, staffReply }),
    });
    if (res.ok) {
      await fetchDashboard(token);
      notifySaved('Question marked answered.');
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center text-sm text-[#475569]">
        Checking staff portal status...
      </div>
    );
  }

  // First-Run Setup or Login Gate
  if (!token || !user) {
    return (
      <section className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white border border-[#E5DFD3] rounded-lg p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#0F2744] text-white rounded-md">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold text-[#0F2744]">
                {needsSetup ? 'Claim Shop Owner Account' : 'Shop Staff Sign In'}
              </h1>
              <p className="text-xs text-[#64748B]">
                {needsSetup
                  ? 'First-time setup: create the owner password to manage catalogue & orders.'
                  : hasMasterPasscode
                  ? 'Sign in with staff credentials or configured owner passcode.'
                  : 'Protected area for Madina Fabrics owner and order staff.'}
              </p>
            </div>
          </div>

          <form onSubmit={needsSetup ? handleSetup : handleLogin} className="space-y-4">
            {needsSetup && (
              <div>
                <label className="block text-xs font-medium text-[#0F2744] mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  required
                  value={loginDisplayName}
                  onChange={(e) => setLoginDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D8D0C2] rounded-md bg-[#FAF8F4]"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-[#0F2744] mb-1">
                Username
              </label>
              <input
                type="text"
                required
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D8D0C2] rounded-md bg-[#FAF8F4]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0F2744] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={needsSetup ? 6 : 1}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder={needsSetup ? 'Minimum 6 characters' : 'Enter password'}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D8D0C2] rounded-md bg-[#FAF8F4]"
              />
            </div>
            {authError && (
              <p role="alert" className="text-xs font-medium text-[#991B1B]">
                {authError}
              </p>
            )}
            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-[#0D7377] hover:bg-[#0A5C60] text-white text-sm font-medium rounded-md cursor-pointer"
            >
              {needsSetup ? 'Create Owner Account & Enter' : 'Sign In'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  const isOwner = user.role === 'owner';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Top Staff Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5DFD3] no-print">
        <div>
          <p className="text-xs text-[#64748B]">
            Signed in as {user.displayName} ({isOwner ? 'Owner / Admin' : 'Order Staff'})
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#0F2744]">
            Shop Operations & Catalogue
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {saveFeedback && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D7377]">
              <CheckCircle2 className="w-4 h-4" />
              {saveFeedback}
            </span>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-3.5 py-2 border border-[#D8D0C2] bg-white hover:bg-[#FAF8F4] text-xs font-medium text-[#0F2744] rounded-md cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Low Stock Alert Strip */}
      {lowStockProducts.length > 0 && (
        <div className="bg-[#FEF3C7] border border-[#F59E0B]/40 rounded-lg p-3.5 flex items-center justify-between flex-wrap gap-3 text-xs text-[#78350F] no-print">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              <strong>Low Stock Alert:</strong>{' '}
              {lowStockProducts
                .map((p) => `${p.name} (${p.stock} ${p.unit} left)`)
                .join(' · ')}
            </span>
          </div>
        </div>
      )}

      {dashError && (
        <p className="text-sm text-[#991B1B] bg-[#FEF2F2] p-3 rounded border border-[#FECACA]">
          {dashError}
        </p>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-[#EFE9DD] rounded-lg w-fit no-print">
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md cursor-pointer ${
            tab === 'orders' ? 'bg-white text-[#0F2744] shadow-sm' : 'text-[#475569]'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          <span>Orders ({orders.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('products')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md cursor-pointer ${
            tab === 'products' ? 'bg-white text-[#0F2744] shadow-sm' : 'text-[#475569]'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Products ({products.length})</span>
        </button>
        {isOwner && (
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md cursor-pointer ${
              tab === 'categories' ? 'bg-white text-[#0F2744] shadow-sm' : 'text-[#475569]'
            }`}
          >
            <Tag className="w-4 h-4" />
            <span>Categories</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setTab('questions')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md cursor-pointer ${
            tab === 'questions' ? 'bg-white text-[#0F2744] shadow-sm' : 'text-[#475569]'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Questions ({questions.filter((q) => !q.answered).length})</span>
        </button>
        {isOwner && (
          <button
            type="button"
            onClick={() => setTab('settings')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md cursor-pointer ${
              tab === 'settings' ? 'bg-white text-[#0F2744] shadow-sm' : 'text-[#475569]'
            }`}
          >
            <SettingsIcon className="w-4 h-4" />
            <span>Settings & Staff</span>
          </button>
        )}
      </div>

      {/* TAB 1: ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white border border-[#E5DFD3] rounded-lg p-4 no-print">
            <input
              type="text"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="Search by reference, name, or phone..."
              className="sm:col-span-5 px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
            />
            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="sm:col-span-4 px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
            >
              <option value="all">All Statuses</option>
              {ORDER_STATUS_LIST.map((st) => (
                <option key={st} value={st}>
                  {t.orderStatuses[st]}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={orderDateFilter}
              onChange={(e) => setOrderDateFilter(e.target.value)}
              className="sm:col-span-3 px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
            />
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white border border-[#E5DFD3] rounded-lg p-12 text-center text-sm text-[#64748B]">
              No orders found matching your search.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Order List */}
              <div className="lg:col-span-5 bg-white border border-[#E5DFD3] rounded-lg divide-y divide-[#F1ECE2] no-print">
                {filteredOrders.map((o) => {
                  const active = selectedOrder?.id === o.id;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setSelectedOrderId(o.id)}
                      className={`w-full text-left p-4 transition-colors cursor-pointer ${
                        active ? 'bg-[#0F2744] text-white' : 'hover:bg-[#FAF8F4]'
                      }`}
                    >
                      <div className="flex justify-between items-baseline">
                        <span className="font-mono-num text-sm font-semibold">
                          {o.reference}
                        </span>
                        <span className="font-mono-num text-sm font-semibold">
                          {formatPkr(o.totalPkr)}
                        </span>
                      </div>
                      <p className={`text-xs mt-1 ${active ? 'text-[#E5DFD3]' : 'text-[#475569]'}`}>
                        {o.customer.name} · {o.customer.phone}
                      </p>
                      <p className={`text-xs mt-1 ${active ? 'text-[#93C5FD]' : 'text-[#0D7377] font-medium'}`}>
                        {t.orderStatuses[o.status]} · {o.payment.method.toUpperCase()} ({o.payment.status})
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Order Detail + Print View */}
              {selectedOrder && (
                <div className="lg:col-span-7 bg-white border border-[#E5DFD3] rounded-lg p-6 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5DFD3]">
                    <div>
                      <p className="font-mono-num text-xl font-semibold text-[#0F2744]">
                        {selectedOrder.reference}
                      </p>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {new Date(selectedOrder.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D8D0C2] rounded text-xs font-medium text-[#0F2744] hover:bg-[#FAF8F4] cursor-pointer no-print"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Order Summary</span>
                    </button>
                  </div>

                  {/* Customer Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#FAF8F4] p-4 rounded-md border border-[#E5DFD3]">
                    <div>
                      <p className="text-xs text-[#64748B]">Customer</p>
                      <p className="font-semibold text-[#0F2744]">{selectedOrder.customer.name}</p>
                      <p className="font-mono-num text-xs text-[#475569]">
                        {selectedOrder.customer.phone} ({selectedOrder.customer.preferredContact})
                      </p>
                      {selectedOrder.customer.email && (
                        <p className="text-xs text-[#64748B]">{selectedOrder.customer.email}</p>
                      )}
                    </div>
                    <div>
                      <p className="text-xs text-[#64748B]">Delivery ({selectedOrder.customer.deliveryMethod})</p>
                      <p className="text-[#0F2744] mt-0.5">
                        {selectedOrder.customer.address}, {selectedOrder.customer.city}
                      </p>
                      {selectedOrder.customer.notes && (
                        <p className="text-xs text-[#9A7432] mt-1">
                          Note: {selectedOrder.customer.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Line Items & Measurements */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-[#0F2744]">Items & Measurements</h3>
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="p-4 border border-[#E5DFD3] rounded-md space-y-2 text-sm">
                        <div className="flex justify-between gap-3">
                          <div>
                            <p className="font-semibold text-[#0F2744]">{item.name}</p>
                            <p className="text-xs text-[#64748B]">
                              SKU: {item.sku} · {item.quantity} {item.unit} × {formatPkr(item.unitPricePkr)}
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
                          </div>
                          <span className="font-mono-num font-semibold text-[#0F2744]">
                            {formatPkr(item.lineTotalPkr)}
                          </span>
                        </div>

                        {item.styleOptions && (
                          <div className="text-xs text-[#475569] bg-[#FAF8F4] p-2.5 rounded">
                            Style: {item.styleOptions.collarOrNeckline} · {item.styleOptions.sleeveStyle} ·{' '}
                            {item.styleOptions.trouserStyle} · {item.styleOptions.finishing}
                          </div>
                        )}

                        {item.measurements && item.measurements.mode === 'custom_measure' && (
                          <div className="bg-[#FAF8F4] border border-[#E5DFD3] p-3 rounded text-xs space-y-1.5">
                            <p className="font-semibold text-[#0D7377]">
                              Measurements ({item.measurements.unit})
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 font-mono-num">
                              {Object.entries(item.measurements.values).map(([k, v]) =>
                                v ? (
                                  <span key={k}>
                                    {k}: <strong>{v}</strong>
                                  </span>
                                ) : null
                              )}
                            </div>
                            {item.measurements.notes && (
                              <p className="text-[#475569]">Notes: {item.measurements.notes}</p>
                            )}
                            {item.measurements.referencePhotoDataUrl && (
                              <img
                                src={item.measurements.referencePhotoDataUrl}
                                alt="Customer style reference"
                                className="w-24 h-24 object-cover rounded border border-[#D8D0C2] mt-1"
                              />
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                    <div className="flex justify-between text-sm pt-2">
                      <span className="text-[#475569]">
                        Subtotal {formatPkr(selectedOrder.subtotalPkr)} + Delivery{' '}
                        {formatPkr(selectedOrder.deliveryFeePkr)}
                      </span>
                      <span className="font-mono-num text-base font-semibold text-[#0F2744]">
                        Total: {formatPkr(selectedOrder.totalPkr)}
                      </span>
                    </div>
                  </div>

                  {/* Status & Payment Controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#E5DFD3] no-print">
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-[#0F2744]">
                        Update Order Status
                      </label>
                      <select
                        value={selectedOrder.status}
                        onChange={(e) =>
                          updateOrder(selectedOrder.id, {
                            status: e.target.value as OrderStatus,
                            statusNote: statusNoteDraft,
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                      >
                        {ORDER_STATUS_LIST.map((st) => (
                          <option key={st} value={st}>
                            {t.orderStatuses[st]}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={statusNoteDraft}
                        onChange={(e) => setStatusNoteDraft(e.target.value)}
                        placeholder="Optional status note before changing..."
                        className="w-full px-3 py-1.5 text-xs border border-[#D8D0C2] rounded-md"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-[#0F2744]">
                        Payment Verification ({selectedOrder.payment.method})
                      </label>
                      <select
                        value={selectedOrder.payment.status}
                        onChange={(e) =>
                          updateOrder(selectedOrder.id, {
                            paymentStatus: e.target.value as Order['payment']['status'],
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                      >
                        <option value="pending">Pending (COD)</option>
                        <option value="awaiting_verification">Awaiting Verification</option>
                        <option value="verified">Verified / Paid</option>
                      </select>
                      {selectedOrder.payment.referenceNote && (
                        <p className="text-xs text-[#475569]">
                          Customer Ref: {selectedOrder.payment.referenceNote}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Internal Staff Notes */}
                  <div className="pt-4 border-t border-[#E5DFD3] space-y-3 no-print">
                    <p className="text-xs font-semibold text-[#0F2744]">Internal Staff Notes</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={internalNoteDraft}
                        onChange={(e) => setInternalNoteDraft(e.target.value)}
                        placeholder="Add private staff note (e.g. Called customer, confirmed 40 in length)..."
                        className="flex-1 px-3 py-2 text-xs border border-[#D8D0C2] rounded-md"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (internalNoteDraft.trim()) {
                            updateOrder(selectedOrder.id, { internalNote: internalNoteDraft });
                          }
                        }}
                        className="px-4 py-2 bg-[#0F2744] text-white text-xs font-medium rounded-md cursor-pointer"
                      >
                        Add Note
                      </button>
                    </div>
                    {selectedOrder.internalNotes.map((n, i) => (
                      <p key={i} className="text-xs text-[#475569] bg-[#FAF8F4] p-2.5 rounded">
                        <strong>{n.author}:</strong> {n.note}{' '}
                        <span className="text-[#94A3B8]">
                          ({new Date(n.timestamp).toLocaleString()})
                        </span>
                      </p>
                    ))}
                  </div>

                  {/* Audit Trail */}
                  <div className="pt-3 border-t border-[#F1ECE2] space-y-1.5">
                    <p className="text-xs font-semibold text-[#64748B]">Audit History</p>
                    {selectedOrder.statusHistory.map((h, i) => (
                      <p key={i} className="text-xs text-[#475569]">
                        {t.orderStatuses[h.status]} — {h.updatedBy} ·{' '}
                        {new Date(h.timestamp).toLocaleString()}
                        {h.note ? ` (${h.note})` : ''}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PRODUCTS & STOCK */}
      {tab === 'products' && (
        <div className="space-y-6">
          {isOwner && (
            <div className="flex justify-between items-center">
              <p className="text-sm text-[#475569]">
                Manage prices in PKR, sale dates, units (metre/yard/piece/suit), and stock.
              </p>
              <button
                type="button"
                onClick={openNewProductForm}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0D7377] hover:bg-[#0A5C60] text-white text-xs font-medium rounded-md cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>
          )}

          {editingProduct && isOwner && (
            <form
              onSubmit={handleSaveProduct}
              className="bg-white border border-[#0D7377] rounded-lg p-6 space-y-4"
            >
              <h2 className="font-display text-2xl font-semibold text-[#0F2744]">
                {editingProduct.id ? 'Edit Product' : 'New Product'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">SKU</label>
                  <input
                    type="text"
                    value={editingProduct.sku || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Category</label>
                  <select
                    value={editingProduct.categoryId || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, categoryId: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Type</label>
                  <select
                    value={editingProduct.type || 'fabric'}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        type: e.target.value as ProductType,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                  >
                    <option value="fabric">Fabric</option>
                    <option value="readymade">Ready-Made</option>
                    <option value="stitching">Custom Stitching</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Unit</label>
                  <select
                    value={editingProduct.unit || 'metre'}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        unit: e.target.value as ProductUnit,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                  >
                    <option value="metre">Metre</option>
                    <option value="yard">Yard</option>
                    <option value="piece">Piece</option>
                    <option value="suit">Suit</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Price (PKR) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editingProduct.pricePkr ?? ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, pricePkr: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Sale Price (PKR)</label>
                  <input
                    type="number"
                    value={editingProduct.salePricePkr ?? ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        salePricePkr: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Stock</label>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    value={editingProduct.stock ?? 0}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md font-mono-num"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Min Qty</label>
                  <input
                    type="number"
                    step="0.5"
                    min={0.5}
                    value={editingProduct.minQty ?? 1}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, minQty: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Qty Step</label>
                  <input
                    type="number"
                    step="0.5"
                    min={0.5}
                    value={editingProduct.qtyStep ?? 0.5}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, qtyStep: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Sale Start</label>
                  <input
                    type="date"
                    value={editingProduct.saleStartDate || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        saleStartDate: e.target.value || null,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Sale End</label>
                  <input
                    type="date"
                    value={editingProduct.saleEndDate || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        saleEndDate: e.target.value || null,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Stitching Fee (PKR)</label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.stitchingFeePkr ?? 0}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        stitchingFeePkr: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md font-mono-num"
                  />
                </div>
              </div>

              {editingProduct.type === 'stitching' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Default Garment Kind</label>
                    <select
                      value={editingProduct.garmentKind || 'shalwar_kameez_men'}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          garmentKind: e.target.value as GarmentKind,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                    >
                      <option value="shalwar_kameez_men">Men&apos;s Shalwar Kameez</option>
                      <option value="kurta_pajama_men">Men&apos;s Kurta Pajama</option>
                      <option value="waistcoat">Waistcoat</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">English Description</label>
                  <textarea
                    rows={2}
                    value={editingProduct.descriptionEn || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, descriptionEn: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Roman Urdu Description</label>
                  <textarea
                    rows={2}
                    value={editingProduct.descriptionUr || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, descriptionUr: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Colors (Name:#HEX, comma separated)
                  </label>
                  <input
                    type="text"
                    value={colorInput}
                    onChange={(e) => setColorInput(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Primary Photo (Studio Preset or URL)
                  </label>
                  <select
                    value={editingProduct.images?.[0] || STUDIO_GALLERY[0].url}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, images: [e.target.value] })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                  >
                    {STUDIO_GALLERY.map((g) => (
                      <option key={g.url} value={g.url}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.featured)}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, featured: e.target.checked })
                    }
                  />
                  <span>Featured on Home</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.newArrival)}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, newArrival: e.target.checked })
                    }
                  />
                  <span>New Arrival</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.bestSeller)}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, bestSeller: e.target.checked })
                    }
                  />
                  <span>Best Seller</span>
                </label>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0D7377] text-white text-sm font-medium rounded-md cursor-pointer"
                >
                  Save Product
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 border border-[#D8D0C2] text-sm rounded-md cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-[#E5DFD3] rounded-lg overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF8F4] border-b border-[#E5DFD3] text-xs text-[#64748B]">
                <tr>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Type / Unit</th>
                  <th className="py-3 px-4">PKR Price</th>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4">Status</th>
                  {isOwner && <th className="py-3 px-4 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1ECE2]">
                {products.map((p) => {
                  const low = p.stock <= p.lowStockThreshold;
                  return (
                    <tr key={p.id} className={p.archived ? 'opacity-50' : ''}>
                      <td className="py-3 px-4">
                        <p className="font-medium text-[#0F2744]">{p.name}</p>
                        <p className="font-mono-num text-xs text-[#64748B]">{p.sku}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#475569]">
                        {p.type} · {p.unit}
                      </td>
                      <td className="py-3 px-4 font-mono-num">
                        {formatPkr(p.pricePkr)}
                        {p.salePricePkr ? (
                          <span className="block text-xs text-[#9A7432]">
                            Sale: {formatPkr(p.salePricePkr)}
                          </span>
                        ) : null}
                      </td>
                      <td
                        className={`py-3 px-4 font-mono-num font-medium ${
                          p.stock <= 0
                            ? 'text-[#991B1B]'
                            : low
                            ? 'text-[#9A7432]'
                            : 'text-[#0D7377]'
                        }`}
                      >
                        {p.stock} {p.unit}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {p.archived ? 'Archived' : 'Active'}
                      </td>
                      {isOwner && (
                        <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            className="text-xs font-medium text-[#0D7377] hover:underline cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleArchiveProduct(p)}
                            className="inline-flex items-center gap-1 text-xs text-[#64748B] hover:text-[#0F2744] cursor-pointer"
                          >
                            <Archive className="w-3.5 h-3.5" />
                            <span>{p.archived ? 'Restore' : 'Archive'}</span>
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CATEGORIES (OWNER) */}
      {tab === 'categories' && isOwner && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleCreateCategory}
            className="md:col-span-5 bg-white border border-[#E5DFD3] rounded-lg p-5 space-y-3"
          >
            <h2 className="font-display text-xl font-semibold text-[#0F2744]">Add Category</h2>
            <input
              type="text"
              required
              value={newCatEn}
              onChange={(e) => setNewCatEn(e.target.value)}
              placeholder="Category Name (English)"
              className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
            />
            <input
              type="text"
              value={newCatUr}
              onChange={(e) => setNewCatUr(e.target.value)}
              placeholder="Category Name (Roman Urdu)"
              className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
            />
            <textarea
              rows={2}
              value={newCatDescEn}
              onChange={(e) => setNewCatDescEn(e.target.value)}
              placeholder="Short description..."
              className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#0D7377] text-white text-xs font-medium rounded-md cursor-pointer"
            >
              Create Category
            </button>
          </form>

          <div className="md:col-span-7 bg-white border border-[#E5DFD3] rounded-lg divide-y divide-[#F1ECE2]">
            {categories.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-[#0F2744]">
                    {c.nameEn} <span className="text-xs font-normal text-[#64748B]">/ {c.nameUr}</span>
                  </p>
                  <p className="text-xs text-[#475569] mt-0.5">{c.descriptionEn}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleArchiveCategory(c)}
                  className="text-xs font-medium text-[#0D7377] hover:underline cursor-pointer shrink-0"
                >
                  {c.archived ? 'Restore' : 'Archive'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CUSTOMER QUESTIONS */}
      {tab === 'questions' && (
        <div className="bg-white border border-[#E5DFD3] rounded-lg divide-y divide-[#F1ECE2]">
          {questions.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#64748B]">
              No customer questions submitted yet.
            </div>
          ) : (
            questions.map((q) => (
              <div key={q.id} className="p-5 space-y-2">
                <div className="flex flex-wrap justify-between gap-2 text-xs text-[#64748B]">
                  <span>
                    <strong className="text-[#0F2744]">{q.customerName}</strong> ({q.phone}) about{' '}
                    <strong>{q.productName}</strong>
                  </span>
                  <span className={q.answered ? 'text-[#0D7377] font-semibold' : 'text-[#9A7432] font-semibold'}>
                    {q.answered ? 'Answered' : 'Open'}
                  </span>
                </div>
                <p className="text-sm text-[#0F2744]">{q.question}</p>
                {!q.answered && (
                  <button
                    type="button"
                    onClick={() => handleAnswerQuestion(q.id, 'Replied via WhatsApp/Phone')}
                    className="px-3 py-1.5 bg-[#0F2744] text-white text-xs rounded cursor-pointer"
                  >
                    Mark Answered
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 5: SETTINGS & STAFF (OWNER) */}
      {tab === 'settings' && isOwner && settings && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-7 bg-white border border-[#E5DFD3] rounded-lg p-6 space-y-5"
          >
            <h2 className="font-display text-2xl font-semibold text-[#0F2744]">
              Store Copy, Delivery & Payment Settings
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Hero Headline (English)</label>
                <input
                  type="text"
                  value={settings.heroTitleEn}
                  onChange={(e) => setSettings({ ...settings, heroTitleEn: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Hero Headline (Roman Urdu)</label>
                <input
                  type="text"
                  value={settings.heroTitleUr}
                  onChange={(e) => setSettings({ ...settings, heroTitleUr: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Phone</label>
                <input
                  type="text"
                  value={settings.phone}
                  onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">WhatsApp Digits</label>
                <input
                  type="text"
                  value={settings.whatsappNumber}
                  onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Free Delivery Over (PKR)</label>
                <input
                  type="number"
                  value={settings.freeDeliveryThresholdPkr}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      freeDeliveryThresholdPkr: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md font-mono-num"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Opening Hours (English)</label>
              <input
                type="text"
                value={settings.openingHoursEn}
                onChange={(e) => setSettings({ ...settings, openingHoursEn: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
              />
            </div>

            <div className="space-y-3 pt-3 border-t border-[#E5DFD3]">
              <p className="text-xs font-semibold text-[#0F2744]">Payment Options & Instructions</p>
              <div className="flex flex-wrap gap-5 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.localPickupEnabled}
                    onChange={(e) =>
                      setSettings({ ...settings, localPickupEnabled: e.target.checked })
                    }
                  />
                  <span>Allow Local Pickup</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.paymentMethods.codEnabled}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        paymentMethods: {
                          ...settings.paymentMethods,
                          codEnabled: e.target.checked,
                        },
                      })
                    }
                  />
                  <span>Enable Cash on Delivery</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.paymentMethods.bankEnabled}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        paymentMethods: {
                          ...settings.paymentMethods,
                          bankEnabled: e.target.checked,
                        },
                      })
                    }
                  />
                  <span>Enable Bank Transfer</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.paymentMethods.walletEnabled}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        paymentMethods: {
                          ...settings.paymentMethods,
                          walletEnabled: e.target.checked,
                        },
                      })
                    }
                  />
                  <span>Enable Mobile Wallet</span>
                </label>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Bank Transfer Details (EN)</label>
                <textarea
                  rows={2}
                  value={settings.paymentMethods.bankDetailsEn}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentMethods: {
                        ...settings.paymentMethods,
                        bankDetailsEn: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Mobile Wallet Details (EN)</label>
                <textarea
                  rows={2}
                  value={settings.paymentMethods.walletDetailsEn}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentMethods: {
                        ...settings.paymentMethods,
                        walletDetailsEn: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-[#0D7377] hover:bg-[#0A5C60] text-white text-sm font-medium rounded-md cursor-pointer"
            >
              Save Settings
            </button>
          </form>

          {/* Staff Accounts Management */}
          <div className="lg:col-span-5 bg-white border border-[#E5DFD3] rounded-lg p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#0D7377]" />
              <h2 className="font-display text-xl font-semibold text-[#0F2744]">
                Staff & Order Handlers
              </h2>
            </div>

            <form onSubmit={handleCreateStaff} className="space-y-3 pb-5 border-b border-[#E5DFD3]">
              <input
                type="text"
                required
                value={newStaffName}
                onChange={(e) => setNewStaffName(e.target.value)}
                placeholder="Staff Display Name"
                className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={newStaffUsername}
                  onChange={(e) => setNewStaffUsername(e.target.value)}
                  placeholder="Username"
                  className="px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                />
                <select
                  value={newStaffRole}
                  onChange={(e) => setNewStaffRole(e.target.value as StaffRole)}
                  className="px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
                >
                  <option value="staff">Order Staff</option>
                  <option value="owner">Owner / Admin</option>
                </select>
              </div>
              <input
                type="password"
                required
                minLength={6}
                value={newStaffPass}
                onChange={(e) => setNewStaffPass(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="w-full px-3 py-2 text-sm border border-[#D8D0C2] rounded-md"
              />
              <button
                type="submit"
                className="w-full py-2 bg-[#0F2744] text-white text-xs font-medium rounded-md cursor-pointer"
              >
                Add Staff Login
              </button>
            </form>

            <div className="space-y-2">
              {staffList.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between text-xs p-2.5 bg-[#FAF8F4] rounded border border-[#E5DFD3]"
                >
                  <div>
                    <p className="font-semibold text-[#0F2744]">{s.displayName}</p>
                    <p className="text-[#64748B]">
                      @{s.username} · {s.role}
                    </p>
                  </div>
                  <span className={s.active ? 'text-[#0D7377] font-medium' : 'text-[#991B1B]'}>
                    {s.active ? 'Active' : 'Disabled'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
