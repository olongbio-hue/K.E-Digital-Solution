import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Package,
  Tags,
  ShoppingCart,
  GraduationCap,
  Cpu,
  MessageSquare,
  Settings,
  Plus,
  Send,
  RefreshCw,
} from 'lucide-react';
import { useHub } from '../context/HubContext.tsx';
import { DemoOrder, ProductCategorySlug, ServiceInquiry } from '../types/platform.ts';
import { ThemeSwitcher } from '../components/ThemeSwitcher.tsx';

type AdminTab =
  | 'analytics'
  | 'products'
  | 'orders'
  | 'academy-apps'
  | 'coupons'
  | 'inquiries'
  | 'settings';

const ORDER_STATUS_LABELS: Record<DemoOrder['status'], string> = {
  awaiting_qr_payment: 'Menunggu Bayaran QR',
  pending_verification: 'Menunggu Pengesahan',
  paid: 'Disahkan',
  rejected: 'Ditolak',
};

const INQUIRY_TYPE_LABELS: Record<ServiceInquiry['inquiryType'], string> = {
  corporate: 'Korporat',
  creative_studio: 'Studio Kreatif AI',
  training: 'Latihan',
  general: 'Umum',
};

export const AdminDashboardPage: React.FC = () => {
  const {
    products,
    categories,
    orders,
    courses,
    applications,
    memberships,
    coupons,
    inquiries,
    siteSettings,
    addProductAdmin,
    toggleProductActive,
    updateProductPrice,
    addCouponAdmin,
    toggleCouponActive,
    updateInquiryStatus,
    updateOrderStatus,
    updateSiteSettings,
    integrationStatus,
    refreshIntegrationStatus,
    sendTestTelegramMessage,
  } = useHub();

  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [testingTelegram, setTestingTelegram] = useState(false);
  const [refreshingStatus, setRefreshingStatus] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCat, setNewCat] = useState<ProductCategorySlug>('ai-learning-products');
  const [newPrice, setNewPrice] = useState('79');
  const [newFormat, setNewFormat] = useState('PDF + Templat Boleh Sunting');
  const [newDesc, setNewDesc] = useState('');

  const [couponCode, setCouponCode] = useState('');
  const [couponDesc, setCouponDesc] = useState('');
  const [couponValue, setCouponValue] = useState('15');
  const [couponType, setCouponType] = useState<'percentage' | 'fixed_myr'>('percentage');

  const [settingsForm, setSettingsForm] = useState(siteSettings);

  useEffect(() => {
    setSettingsForm(siteSettings);
  }, [siteSettings]);

  const totalDraftOrderVolume = orders.reduce((sum, o) => sum + o.totalMyr, 0);

  const handleTestTelegram = async () => {
    setTestingTelegram(true);
    try {
      await sendTestTelegramMessage();
    } finally {
      setTestingTelegram(false);
    }
  };

  const handleRefreshIntegrations = async () => {
    setRefreshingStatus(true);
    try {
      await refreshIntegrationStatus();
    } finally {
      setRefreshingStatus(false);
    }
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) return;
    addProductAdmin({
      title: newTitle.trim(),
      categorySlug: newCat,
      priceMyr: Number(newPrice) || 49,
      shortDescription: newDesc.trim(),
      deliveryFormat: newFormat.trim(),
    });
    setNewTitle('');
    setNewDesc('');
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    addCouponAdmin({
      code: couponCode.trim().toUpperCase(),
      description: couponDesc.trim() || 'Diskaun Promosi',
      discountType: couponType,
      discountValue: Number(couponValue) || 10,
      minOrderMyr: 0,
      maxUses: 100,
      isActive: true,
    });
    setCouponCode('');
    setCouponDesc('');
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'analytics', label: 'Analitik & Hasil', icon: BarChart3 },
    { id: 'products', label: 'Produk & Harga', icon: Package },
    { id: 'orders', label: 'Pesanan & Pengesahan QR', icon: ShoppingCart },
    { id: 'academy-apps', label: 'Kursus, Aplikasi & Keahlian', icon: GraduationCap },
    { id: 'coupons', label: 'Kupon & Diskaun', icon: Tags },
    { id: 'inquiries', label: 'Pertanyaan Perkhidmatan', icon: MessageSquare },
    { id: 'settings', label: 'Kandungan Laman Web', icon: Settings },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-6">
        <div>
          <p className="text-xs font-semibold text-brand-accent">Konsol Pentadbir · Pengurusan Hub &amp; Integrasi</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-deep mt-1">
            Operasi K.E Digital Solutions
          </h1>
        </div>
        <p className="text-xs text-ink-muted">
          Dilindungi oleh RLS Supabase <code className="text-brand-accent font-medium">is_admin()</code> dalam persekitaran produksi
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 card-elevated rounded-2xl p-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === item.id
                  ? 'bg-brand text-on-brand font-semibold'
                  : 'text-ink-secondary hover:bg-canvas hover:text-brand-deep'
              }`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          ))}
        </aside>

        <div className="lg:col-span-9 space-y-6">
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="card-elevated rounded-2xl p-5">
                  <p className="text-xs text-ink-muted">Jumlah Pesanan Direkod</p>
                  <p className="font-mono-num text-xl font-bold text-brand-accent mt-1">
                    RM {totalDraftOrderVolume.toFixed(2)}
                  </p>
                </div>
                <div className="card-elevated rounded-2xl p-5">
                  <p className="text-xs text-ink-muted">Produk Katalog</p>
                  <p className="font-mono-num text-xl font-bold text-brand-deep mt-1">
                    {products.length}
                  </p>
                </div>
                <div className="card-elevated rounded-2xl p-5">
                  <p className="text-xs text-ink-muted">Aplikasi AI &amp; Kursus</p>
                  <p className="font-mono-num text-xl font-bold text-brand-deep mt-1">
                    {applications.length + courses.length}
                  </p>
                </div>
                <div className="card-elevated rounded-2xl p-5">
                  <p className="text-xs text-ink-muted">Pertanyaan Terbuka</p>
                  <p className="font-mono-num text-xl font-bold text-brand-deep mt-1">
                    {inquiries.length}
                  </p>
                </div>
              </div>

              {/* Semakan Langsung Supabase & Telegram Bot */}
              <div className="card-elevated rounded-2xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-brand-deep">
                      Status Sambungan Supabase &amp; Telegram Bot
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Semakan langsung kebolehsambungan Secret pelayan tanpa mendedahkan sebarang kunci rahsia.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRefreshIntegrations}
                      disabled={refreshingStatus}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-hairline bg-card text-xs font-semibold text-brand-deep hover:border-brand-accent transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{refreshingStatus ? 'Menyemak...' : 'Semak Semula'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleTestTelegram}
                      disabled={testingTelegram}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-60 text-on-brand text-xs font-semibold transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{testingTelegram ? 'Menghantar...' : 'Uji Notifikasi Telegram'}</span>
                    </button>
                  </div>
                </div>

                {integrationStatus ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="rounded-xl border border-hairline bg-canvas p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-brand-deep">Pangkalan Data Supabase</span>
                        <span className="text-xs font-semibold text-brand-accent">
                          {integrationStatus.supabase.schemaReady
                            ? 'Skema & DB Sedia'
                            : integrationStatus.supabase.connected
                              ? 'Perlu Jalankan SQL'
                              : 'Belum Bersambung'}
                        </span>
                      </div>
                      <p className="text-xs text-ink-secondary leading-relaxed">
                        {integrationStatus.supabase.detail}
                      </p>
                      {integrationStatus.supabase.missingTables.length > 0 && (
                        <p className="text-[11px] font-mono-num text-ink-muted">
                          Jadual belum dicipta: {integrationStatus.supabase.missingTables.join(', ')}
                        </p>
                      )}
                    </div>

                    <div className="rounded-xl border border-hairline bg-canvas p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-brand-deep">Notifikasi Telegram Bot</span>
                        <span className="text-xs font-semibold text-brand-accent">
                          {integrationStatus.telegram.chatReachable
                            ? `Aktif (${integrationStatus.telegram.botUsername || 'Bot'})`
                            : integrationStatus.telegram.botReachable
                              ? 'Bot Aktif · Semak Chat ID'
                              : 'Perlu Semakan Secret'}
                        </span>
                      </div>
                      <p className="text-xs text-ink-secondary leading-relaxed">
                        {integrationStatus.telegram.detail}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-ink-muted">Memuatkan status sambungan pelayan...</p>
                )}
              </div>

              <div className="card-elevated rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-brand-deep">
                  Taburan Kategori Katalog
                </h2>
                <div className="space-y-3">
                  {categories.map((cat) => {
                    const count = products.filter((p) => p.categorySlug === cat.slug).length;
                    const pct = Math.round((count / Math.max(1, products.length)) * 100);
                    return (
                      <div key={cat.id} className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-ink-secondary font-medium">{cat.name}</span>
                          <span className="font-mono-num text-ink-muted">
                            {count} item ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-soft overflow-hidden">
                          <div className="h-full bg-brand-accent" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="space-y-6">
              <form onSubmit={handleAddProduct} className="card-elevated rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-base font-bold text-brand-deep">
                  <Plus className="w-4 h-4 text-brand-accent" />
                  <h2>Tambah Produk Digital (Katalog Pratonton)</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Nama produk"
                    className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
                  />
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="Harga (RM)"
                    className="px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm font-mono-num text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <select
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value as ProductCategorySlug)}
                    className="px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newFormat}
                    onChange={(e) => setNewFormat(e.target.value)}
                    placeholder="Format penghantaran (cth. PDF + Notion)"
                    className="px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Penerangan ringkas komersial"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-semibold transition-colors"
                >
                  Cipta Entri Produk
                </button>
              </form>

              <div className="card-elevated rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-hairline text-xs text-ink-muted bg-canvas">
                        <th className="py-3 px-5 font-semibold">Produk</th>
                        <th className="py-3 px-5 font-semibold">Kategori</th>
                        <th className="py-3 px-5 font-semibold">Harga (MYR)</th>
                        <th className="py-3 px-5 font-semibold">Fail</th>
                        <th className="py-3 px-5 font-semibold text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-soft">
                      {products.map((prod) => (
                        <tr key={prod.id}>
                          <td className="py-3.5 px-5 font-semibold text-brand-deep">{prod.title}</td>
                          <td className="py-3.5 px-5 text-xs text-ink-secondary">{prod.categoryName}</td>
                          <td className="py-3.5 px-5">
                            <input
                              type="number"
                              min="0"
                              value={prod.priceMyr}
                              onChange={(e) => updateProductPrice(prod.id, Number(e.target.value))}
                              aria-label={`Sunting harga untuk ${prod.title}`}
                              className="w-24 px-2.5 py-1.5 rounded-lg bg-canvas border border-hairline font-mono-num text-xs font-semibold text-brand-deep focus:outline-none focus:border-brand-accent"
                            />
                          </td>
                          <td className="py-3.5 px-5 font-mono-num text-xs text-ink-muted">
                            {prod.files.length}
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => toggleProductActive(prod.id)}
                              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                                prod.isActive
                                  ? 'bg-brand-soft text-brand-deep'
                                  : 'bg-soft text-ink-muted'
                              }`}
                            >
                              {prod.isActive ? 'Aktif' : 'Disembunyikan'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="card-elevated rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-hairline flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-brand-deep">
                  Pesanan &amp; Pengesahan DuitNow QR
                </h2>
                <span className="text-xs text-ink-muted">Luluskan pindahan QR yang disahkan</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-hairline text-xs text-ink-muted bg-canvas">
                      <th className="py-3 px-5 font-semibold">No. Pesanan</th>
                      <th className="py-3 px-5 font-semibold">Pelanggan</th>
                      <th className="py-3 px-5 font-semibold">Rujukan QR</th>
                      <th className="py-3 px-5 font-semibold">Status</th>
                      <th className="py-3 px-5 font-semibold text-right">Jumlah</th>
                      <th className="py-3 px-5 font-semibold text-right">Pengesahan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-soft">
                    {orders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="py-3.5 px-5 font-mono-num text-xs font-semibold text-brand-accent">{ord.orderNumber}</td>
                        <td className="py-3.5 px-5">
                          <p className="text-sm font-semibold text-brand-deep">{ord.customerName}</p>
                          <p className="text-xs text-ink-muted truncate max-w-[180px]">{ord.itemsSummary}</p>
                        </td>
                        <td className="py-3.5 px-5 font-mono-num text-xs text-ink-secondary">
                          {ord.paymentReference || 'Menunggu rujukan'}
                        </td>
                        <td className="py-3.5 px-5 text-xs text-ink-secondary">
                          {ORDER_STATUS_LABELS[ord.status]}
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono-num font-semibold text-brand-deep">
                          RM {ord.totalMyr.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => updateOrderStatus(ord.orderNumber, 'paid')}
                              className="px-2.5 py-1 rounded-lg bg-brand-soft text-brand-deep hover:bg-brand hover:text-on-brand text-xs font-semibold transition-colors"
                            >
                              Luluskan
                            </button>
                            <button
                              type="button"
                              onClick={() => updateOrderStatus(ord.orderNumber, 'rejected')}
                              className="px-2.5 py-1 rounded-lg border border-hairline text-ink-muted hover:text-rose-600 hover:border-rose-300 text-xs transition-colors"
                            >
                              Tolak
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'academy-apps' && (
            <div className="space-y-6">
              <div className="card-elevated rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-base font-bold text-brand-deep">
                  <Cpu className="w-4 h-4 text-brand-accent" />
                  <h2>Aplikasi AI ({applications.length})</h2>
                </div>
                <div className="divide-y divide-soft text-sm">
                  {applications.map((a) => (
                    <div key={a.id} className="py-3 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-brand-deep">{a.name}</p>
                        <p className="text-xs text-ink-muted">{a.category}</p>
                      </div>
                      <span className="font-mono-num text-xs font-semibold text-brand-accent">
                        RM {a.monthlyPriceMyr}/bln · RM {a.annualPriceMyr}/thn
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-elevated rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-brand-deep">
                  Kursus Akademi AI ({courses.length}) &amp; Pelan Keahlian ({memberships.length})
                </h2>
                <div className="divide-y divide-soft text-sm">
                  {courses.map((c) => (
                    <div key={c.id} className="py-3 flex items-center justify-between gap-4">
                      <span className="font-medium text-brand-deep">{c.title}</span>
                      <span className="font-mono-num text-xs font-semibold text-brand-accent shrink-0">RM {c.priceMyr}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'coupons' && (
            <div className="space-y-6">
              <form onSubmit={handleAddCoupon} className="card-elevated rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-brand-deep">Cipta Kupon Diskaun</h2>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    required
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="KOD2027"
                    className="px-3.5 py-2 rounded-xl bg-canvas border border-hairline text-sm font-mono-num uppercase text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                  />
                  <select
                    value={couponType}
                    onChange={(e) => setCouponType(e.target.value as 'percentage' | 'fixed_myr')}
                    className="px-3.5 py-2 rounded-xl bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                  >
                    <option value="percentage">Peratusan (%)</option>
                    <option value="fixed_myr">Tetap (RM)</option>
                  </select>
                  <input
                    type="number"
                    min="1"
                    required
                    value={couponValue}
                    onChange={(e) => setCouponValue(e.target.value)}
                    className="px-3.5 py-2 rounded-xl bg-canvas border border-hairline text-sm font-mono-num text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                  />
                  <input
                    type="text"
                    value={couponDesc}
                    onChange={(e) => setCouponDesc(e.target.value)}
                    placeholder="Penerangan"
                    className="px-3.5 py-2 rounded-xl bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-semibold transition-colors"
                >
                  Simpan Kupon
                </button>
              </form>

              <div className="card-elevated rounded-2xl divide-y divide-soft">
                {coupons.map((c) => (
                  <div key={c.id} className="p-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-mono-num text-sm font-bold text-brand-deep">
                        {c.code} · {c.discountType === 'percentage' ? `${c.discountValue}%` : `RM ${c.discountValue}`}
                      </p>
                      <p className="text-xs text-ink-muted">{c.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCouponActive(c.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        c.isActive ? 'bg-brand-soft text-brand-deep' : 'bg-soft text-ink-muted'
                      }`}
                    >
                      {c.isActive ? 'Aktif' : 'Dijeda'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'inquiries' && (
            <div className="card-elevated rounded-2xl divide-y divide-soft">
              <div className="px-6 py-4">
                <h2 className="font-display text-lg font-bold text-brand-deep">
                  Pertanyaan Korporat, Studio &amp; Umum
                </h2>
              </div>
              {inquiries.map((inq) => (
                <div key={inq.id} className="p-6 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-brand-accent">
                        {INQUIRY_TYPE_LABELS[inq.inquiryType]} · {inq.servicePackage}
                      </p>
                      <h3 className="text-sm font-bold text-brand-deep">
                        {inq.fullName} — {inq.organization || inq.email}
                      </h3>
                    </div>
                    <select
                      value={inq.status}
                      onChange={(e) =>
                        updateInquiryStatus(inq.id, e.target.value as typeof inq.status)
                      }
                      aria-label={`Status untuk ${inq.fullName}`}
                      className="px-3 py-1.5 rounded-xl bg-canvas border border-hairline text-xs font-medium text-brand-deep self-start focus:outline-none focus:border-brand-accent"
                    >
                      <option value="new">Baharu</option>
                      <option value="reviewed">Disemak</option>
                      <option value="quoted">Sebut Harga Dihantar</option>
                      <option value="closed">Ditutup</option>
                    </select>
                  </div>
                  <p className="text-sm text-ink-secondary">{inq.message}</p>
                  <p className="text-xs text-ink-muted">
                    {inq.email} {inq.phone ? `· ${inq.phone}` : ''} · {inq.createdAt}
                  </p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="card-elevated rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-bold text-brand-deep">
                    Tema Warna Antara Muka
                  </h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Pilih antara Hijau Hutan, Merah Delima, atau Kuning Emas untuk paparan semasa.
                  </p>
                </div>
                <ThemeSwitcher />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateSiteSettings(settingsForm);
                }}
                className="card-elevated rounded-2xl p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-brand-deep">
                  Tetapan Kandungan &amp; Hubungan Laman Web
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1">Nama Perniagaan</label>
                    <input
                      type="text"
                      value={settingsForm.businessName}
                      onChange={(e) => setSettingsForm({ ...settingsForm, businessName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1">Nombor WhatsApp Business</label>
                    <input
                      type="text"
                      value={settingsForm.whatsappNumber}
                      onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm font-mono-num text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-ink-secondary mb-1">Slogan Jenama</label>
                    <input
                      type="text"
                      value={settingsForm.tagline}
                      onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1">E-mel Rasmi</label>
                    <input
                      type="email"
                      value={settingsForm.contactEmail}
                      onChange={(e) => setSettingsForm({ ...settingsForm, contactEmail: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1">Label Lokasi</label>
                    <input
                      type="text"
                      value={settingsForm.locationLabel}
                      onChange={(e) => setSettingsForm({ ...settingsForm, locationLabel: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1">Nama Akaun DuitNow QR</label>
                    <input
                      type="text"
                      value={settingsForm.qrAccountName}
                      onChange={(e) => setSettingsForm({ ...settingsForm, qrAccountName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1">Label Bank / Dompet QR</label>
                    <input
                      type="text"
                      value={settingsForm.qrBankLabel}
                      onChange={(e) => setSettingsForm({ ...settingsForm, qrBankLabel: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-ink-secondary mb-1">URL Imej DuitNow QR (Pilihan)</label>
                    <input
                      type="url"
                      value={settingsForm.qrImageUrl}
                      onChange={(e) => setSettingsForm({ ...settingsForm, qrImageUrl: e.target.value })}
                      placeholder="https://... (biarkan kosong untuk paparan kod QR pratonton)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-semibold transition-colors"
                >
                  Kemas Kini Kandungan Laman Web
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
