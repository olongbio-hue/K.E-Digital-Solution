import React, { useState } from 'react';
import { Download, BookOpen, Cpu, CreditCard, Settings, User, Package } from 'lucide-react';
import { useHub } from '../context/HubContext.tsx';
import { DemoOrder } from '../types/platform.ts';

type CustomerTab =
  | 'overview'
  | 'purchases'
  | 'courses'
  | 'subscriptions'
  | 'orders'
  | 'settings';

const ORDER_STATUS_LABELS: Record<DemoOrder['status'], string> = {
  awaiting_qr_payment: 'Menunggu Bayaran QR',
  pending_verification: 'Menunggu Pengesahan',
  paid: 'Disahkan',
  rejected: 'Ditolak',
};

const ROLE_LABELS: Record<'Educator' | 'SME Owner' | 'Corporate', string> = {
  Educator: 'Pendidik',
  'SME Owner': 'Usahawan PKS',
  Corporate: 'Korporat',
};

export const CustomerDashboardPage: React.FC = () => {
  const {
    customerProfile,
    setCustomerProfile,
    products,
    courses,
    applications,
    purchasedProductIds,
    enrolledCourseIds,
    orders,
    isSupabaseReady,
    showToast,
    navigate,
  } = useHub();

  const [activeTab, setActiveTab] = useState<CustomerTab>('overview');
  const [nameInput, setNameInput] = useState(customerProfile.name);
  const [orgInput, setOrgInput] = useState(customerProfile.organization);

  const purchasedProducts = products.filter((p) => purchasedProductIds.includes(p.id));
  const enrolledCourses = courses.filter((c) => enrolledCourseIds.includes(c.id));

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomerProfile((prev) => ({
      ...prev,
      name: nameInput,
      organization: orgInput,
    }));
    showToast('Profil akaun dikemas kini dalam sesi pratonton.');
  };

  const navItems: Array<{ id: CustomerTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Ringkasan', icon: User },
    { id: 'purchases', label: 'Belian & Muat Turun', icon: Download },
    { id: 'courses', label: 'Akses Kursus', icon: BookOpen },
    { id: 'subscriptions', label: 'Aplikasi & Keahlian', icon: Cpu },
    { id: 'orders', label: 'Sejarah Pesanan', icon: CreditCard },
    { id: 'settings', label: 'Tetapan Akaun', icon: Settings },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-6">
        <div>
          <p className="text-xs font-semibold text-brand-accent">Portal Pelanggan · Ruang Kerja Demo</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-deep mt-1">
            {customerProfile.name}
          </h1>
        </div>
        <div className="text-xs text-ink-muted">
          Mod Pengesahan:{' '}
          <span className="font-semibold text-brand-deep">
            {isSupabaseReady
              ? 'Supabase Auth Sedia'
              : 'Mod Pratonton (Konfigurasi Supabase Auth untuk log masuk langsung)'}
          </span>
        </div>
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
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="card-elevated rounded-2xl p-5">
                  <p className="text-xs text-ink-muted">Produk Digital</p>
                  <p className="font-mono-num text-2xl font-bold text-brand-deep mt-1">
                    {purchasedProducts.length}
                  </p>
                </div>
                <div className="card-elevated rounded-2xl p-5">
                  <p className="text-xs text-ink-muted">Kursus Didaftar</p>
                  <p className="font-mono-num text-2xl font-bold text-brand-deep mt-1">
                    {enrolledCourses.length}
                  </p>
                </div>
                <div className="card-elevated rounded-2xl p-5">
                  <p className="text-xs text-ink-muted">Peringkat Keahlian</p>
                  <p className="text-sm font-bold text-brand-accent mt-2">
                    {customerProfile.membershipName}
                  </p>
                </div>
              </div>

              <div className="card-elevated rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-brand-deep">
                  Ringkasan Profil
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-ink-muted">E-mel</p>
                    <p className="text-brand-deep font-medium mt-0.5">{customerProfile.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-muted">Organisasi / Sekolah</p>
                    <p className="text-brand-deep font-medium mt-0.5">{customerProfile.organization}</p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-muted">Peranan Akaun</p>
                    <p className="text-brand-deep font-medium mt-0.5">{ROLE_LABELS[customerProfile.role]}</p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-muted">Jenis Sesi</p>
                    <p className="text-ink-secondary mt-0.5">Paparan Pelanggan Demo</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'purchases' && (
            <div className="card-elevated rounded-2xl overflow-hidden">
              <div className="px-6 py-5 border-b border-hairline flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-brand-deep">
                  Produk Dibeli &amp; Sejarah Muat Turun (Demo)
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="text-xs font-semibold text-brand-accent hover:underline"
                >
                  Teroka Kedai
                </button>
              </div>
              <div className="divide-y divide-soft">
                {purchasedProducts.map((prod) => (
                  <div key={prod.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-ink-muted">
                        {prod.categoryName} · {prod.deliveryFormat}
                      </p>
                      <h3 className="text-base font-bold text-brand-deep">{prod.title}</h3>
                      <p className="text-xs text-ink-muted">
                        Fail: {prod.files.map((f) => `${f.fileName} (${f.sizeLabel})`).join(', ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        showToast(
                          `Muat turun untuk ${prod.title} disenaraikan. Sambungkan URL bertandatangan Supabase Storage untuk penghantaran fail langsung.`
                        )
                      }
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-hairline bg-card text-xs font-semibold text-brand-deep hover:border-brand-accent transition-colors whitespace-nowrap self-start sm:self-auto"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Muat Turun Fail</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'courses' && (
            <div className="card-elevated rounded-2xl overflow-hidden">
              <div className="px-6 py-5 border-b border-hairline flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-brand-deep">
                  Akses Kursus Akademi AI (Demo)
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('academy')}
                  className="text-xs font-semibold text-brand-accent hover:underline"
                >
                  Lihat Kursus Lain
                </button>
              </div>
              <div className="divide-y divide-soft">
                {enrolledCourses.map((course) => (
                  <div key={course.id} className="p-6 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-brand-accent">
                          {course.track} · {course.durationLabel}
                        </p>
                        <h3 className="text-base font-bold text-brand-deep">{course.title}</h3>
                      </div>
                      <span className="font-mono-num text-xs text-ink-muted">
                        Kemajuan: 25% (Sampel)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-soft overflow-hidden">
                      <div className="h-full w-1/4 bg-brand-accent" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'subscriptions' && (
            <div className="space-y-6">
              <div className="card-elevated rounded-2xl p-6 space-y-3">
                <p className="text-xs font-semibold text-brand-accent">Status Keahlian (Pratonton)</p>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-brand-deep">
                      {customerProfile.membershipName}
                    </h2>
                    <p className="text-xs text-ink-muted mt-1">
                      Semakan kelayakan akan membaca jadual{' '}
                      <code className="text-brand-accent font-medium">subscriptions</code> di Supabase setelah pengesahan bayaran aktif.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('membership')}
                    className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-semibold whitespace-nowrap self-start transition-colors"
                  >
                    Bandingkan Pelan
                  </button>
                </div>
              </div>

              <div className="card-elevated rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-hairline">
                  <h3 className="font-display text-base font-bold text-brand-deep">
                    Matriks Akses Aplikasi AI
                  </h3>
                </div>
                <div className="divide-y divide-soft">
                  {applications.map((app, i) => (
                    <div key={app.id} className="px-6 py-4 flex items-center justify-between gap-4 text-sm">
                      <div>
                        <p className="font-semibold text-brand-deep">{app.name}</p>
                        <p className="text-xs text-ink-muted">{app.category}</p>
                      </div>
                      <span className="text-xs font-medium text-ink-secondary">
                        {i === 0 ? 'Percubaan Demo Sedia' : 'Belum Dilanggan'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="card-elevated rounded-2xl overflow-hidden">
              <div className="px-6 py-5 border-b border-hairline flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-brand-deep">
                  Sejarah Pesanan &amp; Draf Pratonton
                </h2>
                <Package className="w-4 h-4 text-ink-muted" />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-hairline text-xs text-ink-muted bg-canvas">
                      <th className="py-3 px-6 font-semibold">No. Pesanan</th>
                      <th className="py-3 px-6 font-semibold">Item</th>
                      <th className="py-3 px-6 font-semibold">Rujukan QR</th>
                      <th className="py-3 px-6 font-semibold">Status</th>
                      <th className="py-3 px-6 font-semibold text-right">Jumlah</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-soft">
                    {orders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="py-3.5 px-6 font-mono-num text-xs font-semibold text-brand-accent">
                          {ord.orderNumber}
                        </td>
                        <td className="py-3.5 px-6 text-brand-deep max-w-xs truncate">
                          {ord.itemsSummary}
                        </td>
                        <td className="py-3.5 px-6 text-xs font-mono-num text-ink-secondary">
                          {ord.paymentReference || 'Menunggu pindahan QR'}
                        </td>
                        <td className="py-3.5 px-6 text-xs text-ink-muted">
                          {ORDER_STATUS_LABELS[ord.status]}
                        </td>
                        <td className="py-3.5 px-6 text-right font-mono-num font-semibold text-brand-deep">
                          RM {ord.totalMyr.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="card-elevated rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-brand-deep">
                Tetapan Akaun (Pratonton)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1">Nama Paparan</label>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1">Sekolah / Organisasi</label>
                  <input
                    type="text"
                    value={orgInput}
                    onChange={(e) => setOrgInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-sm font-semibold transition-colors"
              >
                Simpan Perubahan
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
