import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEMO_APPLICATIONS,
  DEMO_CATEGORIES,
  DEMO_COUPONS,
  DEMO_COURSES,
  DEMO_INQUIRIES,
  DEMO_MEMBERSHIPS,
  DEMO_ORDERS,
  DEMO_PRODUCTS,
  DEMO_SITE_SETTINGS,
  PRODUCT_KIT_IMAGE_URL,
} from '../data/demoData.ts';
import {
  AiApplication,
  CartItem,
  ColorTheme,
  Coupon,
  Course,
  DemoOrder,
  MembershipTier,
  PageId,
  Product,
  ProductCategory,
  ServiceInquiry,
  SiteSettings,
} from '../types/platform.ts';
import { isSupabaseClientConfigured } from '../lib/supabase.ts';

interface CustomerPreviewProfile {
  name: string;
  email: string;
  organization: string;
  role: 'Educator' | 'SME Owner' | 'Corporate';
  membershipName: string;
}

export interface IntegrationDiagnostics {
  env: {
    supabaseServer: boolean;
    supabaseClient: boolean;
    telegramBot: boolean;
  };
  supabase: {
    configured: boolean;
    connected: boolean;
    schemaReady: boolean;
    missingTables: string[];
    counts: Record<string, number>;
    detail: string;
  };
  telegram: {
    configured: boolean;
    botReachable: boolean;
    chatReachable: boolean;
    botUsername: string | null;
    chatType: string | null;
    detail: string;
  };
}

export interface ShopFilterState {
  query: string;
  category: string;
  priceRange: 'all' | 'under-60' | '60-120' | 'over-120';
}

interface HubContextValue {
  activePage: PageId;
  navigate: (page: PageId, opts?: { productId?: string; courseId?: string; appId?: string }) => void;
  selectedProductId: string;
  setSelectedProductId: (id: string) => void;
  selectedCourseId: string;
  setSelectedCourseId: (id: string) => void;
  selectedAppId: string;
  setSelectedAppId: (id: string) => void;
  shopFilter: ShopFilterState;
  setShopFilter: React.Dispatch<React.SetStateAction<ShopFilterState>>;

  categories: ProductCategory[];
  products: Product[];
  courses: Course[];
  applications: AiApplication[];
  memberships: MembershipTier[];
  coupons: Coupon[];
  orders: DemoOrder[];
  inquiries: ServiceInquiry[];
  siteSettings: SiteSettings;

  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;

  customerProfile: CustomerPreviewProfile;
  setCustomerProfile: React.Dispatch<React.SetStateAction<CustomerPreviewProfile>>;
  purchasedProductIds: string[];
  enrolledCourseIds: string[];
  addOrderRecord: (order: DemoOrder) => void;
  upsertOrderRecord: (order: DemoOrder) => void;
  updateOrderStatus: (orderNumber: string, status: DemoOrder['status']) => void;
  addInquiryRecord: (inquiry: ServiceInquiry) => void;
  updateInquiryStatus: (id: string, status: ServiceInquiry['status']) => void;
  addProductAdmin: (input: {
    title: string;
    categorySlug: Product['categorySlug'];
    priceMyr: number;
    shortDescription: string;
    deliveryFormat: string;
  }) => void;
  toggleProductActive: (id: string) => void;
  updateProductPrice: (id: string, priceMyr: number) => void;
  addCouponAdmin: (coupon: Omit<Coupon, 'id' | 'usedCount'>) => void;
  toggleCouponActive: (id: string) => void;
  updateSiteSettings: (settings: SiteSettings) => void;

  integrationStatus: IntegrationDiagnostics | null;
  refreshIntegrationStatus: () => Promise<void>;
  sendTestTelegramMessage: () => Promise<void>;

  colorTheme: ColorTheme;
  setColorTheme: (theme: ColorTheme) => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
  isSupabaseReady: boolean;
}

const HubContext = createContext<HubContextValue | null>(null);

export const HubProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [selectedProductId, setSelectedProductId] = useState<string>(DEMO_PRODUCTS[0].id);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(DEMO_COURSES[0].id);
  const [selectedAppId, setSelectedAppId] = useState<string>(DEMO_APPLICATIONS[0].id);
  const [shopFilter, setShopFilter] = useState<ShopFilterState>({
    query: '',
    category: 'all',
    priceRange: 'all',
  });

  const [categories] = useState<ProductCategory[]>(DEMO_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS);
  const [courses, setCourses] = useState<Course[]>(DEMO_COURSES);
  const [applications, setApplications] = useState<AiApplication[]>(DEMO_APPLICATIONS);
  const [memberships] = useState<MembershipTier[]>(DEMO_MEMBERSHIPS);
  const [coupons, setCoupons] = useState<Coupon[]>(DEMO_COUPONS);
  const [orders, setOrders] = useState<DemoOrder[]>(DEMO_ORDERS);
  const [inquiries, setInquiries] = useState<ServiceInquiry[]>(DEMO_INQUIRIES);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEMO_SITE_SETTINGS);
  const [integrationStatus, setIntegrationStatus] = useState<IntegrationDiagnostics | null>(null);

  const [cart, setCart] = useState<CartItem[]>([
    { product: DEMO_PRODUCTS[0], quantity: 1 },
  ]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [customerProfile, setCustomerProfile] = useState<CustomerPreviewProfile>({
    name: 'Aisyah Rahman (Akaun Demo)',
    email: 'aisyah.demo@example.my',
    organization: 'SK Bandar Baru Bangi',
    role: 'Educator',
    membershipName: 'Keahlian Pembelajaran AI (Pratonton)',
  });

  const [purchasedProductIds] = useState<string[]>(['prod-1', 'prod-3']);
  const [enrolledCourseIds] = useState<string[]>(['course-2']);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [colorTheme, setColorThemeState] = useState<ColorTheme>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('ke_digital_theme');
      if (saved === 'hijau' || saved === 'merah' || saved === 'kuning') {
        return saved;
      }
    }
    return 'hijau';
  });

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', colorTheme);
    }
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('ke_digital_theme', colorTheme);
    }
  }, [colorTheme]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const setColorTheme = useCallback(
    (theme: ColorTheme) => {
      setColorThemeState(theme);
      const labels: Record<ColorTheme, string> = {
        hijau: 'Hijau Hutan',
        merah: 'Merah Delima',
        kuning: 'Kuning Emas',
      };
      showToast(`Tema warna ditukar kepada ${labels[theme]}.`);
    },
    [showToast]
  );

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3800);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const refreshIntegrationStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/integrations/status');
      if (res.ok) {
        const data = (await res.json()) as IntegrationDiagnostics;
        setIntegrationStatus(data);
      }
    } catch {
      // Ignore transient network errors
    }
  }, []);

  const sendTestTelegramMessage = useCallback(async () => {
    try {
      const res = await fetch('/api/integrations/test-telegram', { method: 'POST' });
      const data = (await res.json()) as { sent?: boolean; message?: string };
      showToast(data.message || (res.ok ? 'Mesej ujian berjaya dihantar ke Telegram.' : 'Gagal menghantar ujian Telegram.'));
      await refreshIntegrationStatus();
    } catch {
      showToast('Ralat rangkaian semasa menguji sambungan Telegram.');
    }
  }, [refreshIntegrationStatus, showToast]);

  useEffect(() => {
    refreshIntegrationStatus();

    fetch('/api/catalog')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.source === 'supabase' && Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
          if (Array.isArray(data.courses) && data.courses.length > 0) setCourses(data.courses);
          if (Array.isArray(data.applications) && data.applications.length > 0) setApplications(data.applications);
        }
        if (data?.settings) {
          setSiteSettings(data.settings);
        }
      })
      .catch(() => {});

    fetch('/api/preview/inquiries')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.inquiries?.length) {
          setInquiries(data.inquiries);
        }
        if (data?.orders?.length) {
          setOrders(data.orders);
        }
        if (data?.settings) {
          setSiteSettings(data.settings);
        }
      })
      .catch(() => {});
  }, [refreshIntegrationStatus]);

  const navigate = (
    page: PageId,
    opts?: { productId?: string; courseId?: string; appId?: string }
  ) => {
    if (opts?.productId) setSelectedProductId(opts.productId);
    if (opts?.courseId) setSelectedCourseId(opts.courseId);
    if (opts?.appId) setSelectedAppId(opts.appId);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(50, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    showToast(`"${product.title}" telah ditambah ke troli.`);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity: Math.min(50, quantity) } : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cart.reduce((acc, item) => acc + item.product.priceMyr * item.quantity, 0);

  const addOrderRecord = (order: DemoOrder) => {
    setOrders((prev) => [order, ...prev]);
  };

  const upsertOrderRecord = (order: DemoOrder) => {
    setOrders((prev) => {
      const exists = prev.some((o) => o.orderNumber === order.orderNumber);
      if (exists) {
        return prev.map((o) => (o.orderNumber === order.orderNumber ? order : o));
      }
      return [order, ...prev];
    });
  };

  const updateOrderStatus = (orderNumber: string, status: DemoOrder['status']) => {
    const statusLabels: Record<DemoOrder['status'], string> = {
      awaiting_qr_payment: 'Menunggu Bayaran QR',
      pending_verification: 'Menunggu Pengesahan',
      paid: 'Disahkan',
      rejected: 'Ditolak',
    };
    setOrders((prev) =>
      prev.map((o) => (o.orderNumber === orderNumber ? { ...o, status } : o))
    );
    fetch(`/api/orders/${encodeURIComponent(orderNumber)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }).catch(() => {});
    showToast(`Status pesanan ${orderNumber} dikemas kini kepada ${statusLabels[status]}.`);
  };

  const addInquiryRecord = (inquiry: ServiceInquiry) => {
    setInquiries((prev) => [inquiry, ...prev]);
  };

  const updateInquiryStatus = (id: string, status: ServiceInquiry['status']) => {
    setInquiries((prev) => prev.map((inq) => (inq.id === id ? { ...inq, status } : inq)));
    fetch(`/api/inquiries/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }).catch(() => {});
    showToast('Status pertanyaan telah dikemas kini.');
  };

  const addProductAdmin = (input: {
    title: string;
    categorySlug: Product['categorySlug'];
    priceMyr: number;
    shortDescription: string;
    deliveryFormat: string;
  }) => {
    const category = categories.find((c) => c.slug === input.categorySlug) || categories[0];
    const newProd: Product = {
      id: `prod-${Date.now()}`,
      slug: input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      categorySlug: category.slug,
      categoryName: category.name,
      title: input.title,
      shortDescription: input.shortDescription,
      description: input.shortDescription,
      priceMyr: input.priceMyr,
      tags: ['Keluaran Baharu'],
      previewImageUrl: PRODUCT_KIT_IMAGE_URL,
      isFeatured: false,
      isBestseller: false,
      isActive: true,
      deliveryFormat: input.deliveryFormat || 'Muat Turun Digital',
      licenseType: 'Lesen Tunggal',
      files: [
        {
          id: `pf-${Date.now()}`,
          fileName: `${input.title.replace(/\s+/g, '_')}.pdf`,
          fileFormat: 'PDF',
          sizeLabel: '4.2 MB',
          versionLabel: 'v1.0',
        },
      ],
      highlights: ['Ditambah melalui Konsol Pentadbir Pratonton', 'Sedia untuk penyegerakan Supabase'],
      isDemoData: true,
    };
    setProducts((prev) => [newProd, ...prev]);
    showToast(`Produk "${input.title}" telah ditambah ke katalog pratonton.`);
  };

  const toggleProductActive = (id: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p))
    );
  };

  const updateProductPrice = (id: string, priceMyr: number) => {
    if (Number.isNaN(priceMyr) || priceMyr < 0) return;
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, priceMyr } : p)));
    showToast('Harga produk telah dikemas kini.');
  };

  const addCouponAdmin = (coupon: Omit<Coupon, 'id' | 'usedCount'>) => {
    setCoupons((prev) => [
      { ...coupon, id: `coup-${Date.now()}`, usedCount: 0 },
      ...prev,
    ]);
    showToast(`Kupon ${coupon.code} telah dicipta.`);
  };

  const toggleCouponActive = (id: string) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c))
    );
  };

  const updateSiteSettings = (settings: SiteSettings) => {
    setSiteSettings(settings);
    fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.persistedTo === 'supabase') {
          showToast('Tetapan laman web disimpan ke Supabase.');
        } else {
          showToast('Tetapan laman web telah dikemas kini dalam sesi.');
        }
      })
      .catch(() => {
        showToast('Tetapan laman web telah dikemas kini.');
      });
  };

  return (
    <HubContext.Provider
      value={{
        activePage,
        navigate,
        selectedProductId,
        setSelectedProductId,
        selectedCourseId,
        setSelectedCourseId,
        selectedAppId,
        setSelectedAppId,
        shopFilter,
        setShopFilter,
        categories,
        products,
        courses,
        applications,
        memberships,
        coupons,
        orders,
        inquiries,
        siteSettings,
        cart,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        customerProfile,
        setCustomerProfile,
        purchasedProductIds,
        enrolledCourseIds,
        addOrderRecord,
        upsertOrderRecord,
        updateOrderStatus,
        addInquiryRecord,
        updateInquiryStatus,
        addProductAdmin,
        toggleProductActive,
        updateProductPrice,
        addCouponAdmin,
        toggleCouponActive,
        updateSiteSettings,
        integrationStatus,
        refreshIntegrationStatus,
        sendTestTelegramMessage,
        colorTheme,
        setColorTheme,
        toastMessage,
        showToast,
        isSupabaseReady:
          isSupabaseClientConfigured || Boolean(integrationStatus?.env.supabaseClient),
      }}
    >
      {children}
    </HubContext.Provider>
  );
};

export function useHub() {
  const ctx = useContext(HubContext);
  if (!ctx) throw new Error('useHub must be used within HubProvider');
  return ctx;
}
