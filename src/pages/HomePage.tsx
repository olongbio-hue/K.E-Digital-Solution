import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  Check,
  CheckCircle2,
  Cpu,
  Database,
  GraduationCap,
  Layers,
  Mail,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Sparkles,
  Wand2,
  Workflow,
} from 'lucide-react';
import { useHub } from '../context/HubContext.tsx';
import {
  APP_PREVIEW_IMAGE_URL,
  BUSINESS_KIT_IMAGE_URL,
  DEMO_CORPORATE_PACKAGES,
  FOUNDER_IMAGE_URL,
  HERO_IMAGE_URL,
  PRODUCT_KIT_IMAGE_URL,
  PROMPT_VAULT_IMAGE_URL,
  STUDIO_SHOWCASE_IMAGE_URL,
} from '../data/demoData.ts';
import { VisualFallback } from '../components/VisualFallback.tsx';
import { ThemeSwitcher } from '../components/ThemeSwitcher.tsx';

type TrackerMode = 'order' | 'ai-flow';

const CATEGORY_VISUALS: Record<
  string,
  { img: string; icon: React.ComponentType<{ className?: string }>; shortNote: string }
> = {
  'ai-learning-products': {
    img: PRODUCT_KIT_IMAGE_URL,
    icon: BookOpen,
    shortNote: 'Panduan & Buku Kerja',
  },
  'teaching-resources': {
    img: APP_PREVIEW_IMAGE_URL,
    icon: GraduationCap,
    shortNote: 'Templat RPH & PBD',
  },
  'ai-prompts-templates': {
    img: PROMPT_VAULT_IMAGE_URL,
    icon: Wand2,
    shortNote: 'Prompt Sedia Guna',
  },
  'business-digital-kits': {
    img: BUSINESS_KIT_IMAGE_URL,
    icon: Briefcase,
    shortNote: 'SOP & CRM PKS',
  },
  'ai-creator-bundles': {
    img: STUDIO_SHOWCASE_IMAGE_URL,
    icon: Sparkles,
    shortNote: 'Kit Pencipta & Video',
  },
};

export const HomePage: React.FC = () => {
  const {
    categories,
    products,
    applications,
    courses,
    siteSettings,
    navigate,
    addToCart,
    setShopFilter,
  } = useHub();

  const [trackerMode, setTrackerMode] = useState<TrackerMode>('ai-flow');
  const [activePipelineIdx, setActivePipelineIdx] = useState<number>(2);

  const featuredProducts = products.filter((p) => p.isFeatured && p.isActive).slice(0, 3);
  const featuredApps = applications.slice(0, 3);
  const featuredCourses = courses.filter((c) => c.isFeatured).slice(0, 3);

  const whatsappUrl = `https://wa.me/${siteSettings.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    'Salam Cikgu Fed, saya berminat untuk mengetahui lebih lanjut mengenai penyelesaian AI K.E Digital Solutions.'
  )}`;

  const trackerSteps =
    trackerMode === 'ai-flow'
      ? [
          { title: 'Input Topik', detail: 'Topik DSKP / Keperluan PKS' },
          { title: 'Enjin AI', detail: 'Struktur Prompt & Semakan' },
          { title: 'Pratonton', detail: 'Semakan Format Dwibahasa' },
          { title: 'Eksport Siap', detail: 'PDF, DOCX & CSV Sedia' },
        ]
      : [
          { title: 'Pesanan Troli', detail: 'Rekod Item & Kupon MYR' },
          { title: 'Imbas QR', detail: 'Bayaran DuitNow QR' },
          { title: 'Telegram Bot', detail: 'Makluman Pentadbir Pantas' },
          { title: 'Akses Dibuka', detail: 'Fail & Kursus Pelanggan' },
        ];

  return (
    <div className="space-y-16 pb-8">
      {/* 1. BAHAGIAN HERO BERSIH GAYA EDITORIAL & TEKNOLOGI AI */}
      <section className="relative overflow-hidden border-b border-hairline bg-canvas">
        <div className="absolute inset-0 bg-tech-grid opacity-75 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 relative z-10 space-y-8">
          {/* Bar Pemilih Tema Warna di atas lipatan (di luar header) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-ink-muted">
              Hab Pendidikan AI &amp; Automasi Digital Malaysia
            </p>
            <ThemeSwitcher />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Lajur Kiri: Tajuk Editorial Serif + CTA + 3 Kepercayaan */}
            <div className="lg:col-span-6 space-y-6">
              <p className="font-display italic text-2xl sm:text-[1.75rem] text-brand-accent">
                Inovasi AI &amp; Digital Malaysia
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-bold leading-[1.06] text-brand-deep headline-balance">
                Pendidikan Pintar,
                <br />
                Bisnes Digital
              </h1>

              <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-lg">
                Kit pengajaran AI dwibahasa, aplikasi web sekolah khusus, dan sistem automasi
                perniagaan daripada Cikgu Fed terus ke ruang kerja anda.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="inline-flex items-center gap-3 pl-6 pr-3.5 py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-sm font-semibold transition-colors whitespace-nowrap shadow-sm"
                >
                  <span>Terokai Kedai</span>
                  <span className="w-6 h-6 rounded-full bg-card text-brand-deep flex items-center justify-center">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    document.getElementById('kategori-digital')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-muted-border bg-card hover:border-brand-accent text-sm font-semibold text-ink transition-colors whitespace-nowrap"
                >
                  Teroka Kategori
                </button>
              </div>

              {/* Jalur 3 Kelebihan Ringkas seperti Rujukan */}
              <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-hairline">
                {[
                  {
                    icon: ShieldCheck,
                    title: 'Kit AI Disahkan',
                    sub: 'Selaras DSKP & PKS',
                  },
                  {
                    icon: QrCode,
                    title: 'DuitNow QR Pantas',
                    sub: 'Notifikasi Telegram Terus',
                  },
                  {
                    icon: Cpu,
                    title: '5 Aplikasi AI Web',
                    sub: 'Sedia untuk Sekolah',
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-brand-soft text-brand-deep flex items-center justify-center shrink-0">
                      <item.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-brand-deep">{item.title}</p>
                      <p className="text-[11px] text-ink-muted">{item.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Lajur Kanan: Visual Utama Bersih + Kad Aksara Gelap Berjenama */}
            <div className="lg:col-span-6 relative">
              <div className="rounded-[28px] overflow-hidden border border-hairline bg-card shadow-[0_24px_55px_-26px_rgba(0,0,0,0.2)] aspect-[4/3]">
                <VisualFallback
                  src={HERO_IMAGE_URL}
                  alt="Hab Inovasi Digital dan AI K.E Digital Solutions"
                  title="Hab Inovasi AI K.E Digital Solutions"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="mt-4 sm:mt-0 sm:absolute sm:bottom-5 sm:left-5 rounded-2xl bg-brand-deep text-white px-5 py-3.5 shadow-xl flex items-center gap-3 border border-brand-accent/40">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <Cpu className="w-4 h-4 text-brand-highlight" />
                </div>
                <div>
                  <p className="text-xs font-bold leading-tight">K.E Digital Hub 2027</p>
                  <p className="text-[11px] text-brand-highlight-muted">Teknologi AI &amp; Automasi Tempatan</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TEROKA MENGIKUT KATEGORI (5 KAD BERSIH DENGAN IKON BULAT BERTINDIH) */}
      <section id="kategori-digital" className="bg-card py-14 border-y border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-1.5">
            <p className="text-xs font-semibold tracking-wide text-brand-accent">
              Teroka Mengikut Kategori
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-brand-deep headline-balance">
              Pilihan Produk Digital &amp; AI Terbaik untuk Anda
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {categories.map((cat) => {
              const visual = CATEGORY_VISUALS[cat.slug] || {
                img: PRODUCT_KIT_IMAGE_URL,
                icon: Layers,
                shortNote: 'Sumber Digital',
              };
              const IconComp = visual.icon;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setShopFilter({ query: '', category: cat.slug, priceRange: 'all' });
                    navigate('shop');
                  }}
                  className="group text-left rounded-2xl border border-hairline bg-canvas hover:bg-card hover:border-brand-accent/50 overflow-hidden transition-all shadow-xs hover:shadow-md flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] w-full overflow-hidden bg-brand-soft">
                      <VisualFallback
                        src={visual.img}
                        alt={cat.name}
                        title={cat.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="relative px-4 pb-5 pt-7">
                      {/* Ikon Bulat Bertindih di Bawah Gambar */}
                      <div className="absolute -top-6 left-4 w-11 h-11 rounded-full bg-card border border-hairline text-brand-deep flex items-center justify-center shadow-sm">
                        <IconComp className="w-5 h-5" />
                      </div>

                      <div className="flex items-end justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-sans-ui text-sm font-bold text-brand-deep group-hover:text-brand-accent leading-snug">
                            {cat.name}
                          </h3>
                          <p className="text-xs text-ink-muted mt-0.5 truncate">{visual.shortNote}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-ink-secondary group-hover:text-brand-deep group-hover:translate-x-0.5 transition-all shrink-0 mb-0.5" />
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. DARI MAKMAL DIGITAL KE SEKOLAH & BISNES + KAD PENJEJAKAN INTERAKTIF */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Lajur Kiri */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <p className="font-display italic text-2xl text-brand-accent">Dari Makmal Cikgu Fed</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-brand-deep leading-tight headline-balance">
                Terus ke Ruang Kerja, Pantas &amp; Tersusun
              </h2>
            </div>

            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              Setiap produk digital, aplikasi web AI, dan tempahan DuitNow QR diuruskan dengan
              aliran kerja telus daripada semakan sehingga akses dibuka untuk anda.
            </p>

            <div className="space-y-4">
              {[
                {
                  icon: Workflow,
                  title: 'Aliran Kerja AI Interaktif',
                  desc: 'Jana rangka RPH, semak jawapan OMR, dan urus pelaporan secara berstruktur.',
                },
                {
                  icon: QrCode,
                  title: 'Pengesahan DuitNow QR & Telegram',
                  desc: 'Setiap rujukan pindahan direkodkan ke Supabase dan dimaklumkan terus ke bot.',
                },
                {
                  icon: Database,
                  title: 'Akses Sumber Digital Terlindung',
                  desc: 'Fail PdP, kursus Akademi AI, dan aplikasi disimpan rapi di portal pelanggan.',
                },
              ].map((feat) => (
                <div key={feat.title} className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-brand text-on-brand flex items-center justify-center shrink-0 mt-0.5">
                    <feat.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-sans-ui text-sm font-bold text-brand-deep">{feat.title}</h3>
                    <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">{feat.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => navigate('apps')}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-sm font-semibold transition-colors"
              >
                <span>Buka Aplikasi AI</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Lajur Kanan: Kad Penjejakan Aliran Digital & Pesanan */}
          <div className="lg:col-span-7">
            <div className="card-elevated rounded-[24px] p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-hairline pb-4">
                <div>
                  <h3 className="font-sans-ui text-base font-bold text-brand-deep">
                    {trackerMode === 'ai-flow'
                      ? 'Pemantau Aliran Pemprosesan AI'
                      : 'Jejak Pesanan DuitNow QR Anda'}
                  </h3>
                  <p className="text-xs text-ink-muted">Klik mana-mana langkah untuk melihat perincian</p>
                </div>

                {/* Penukar Mod Interaktif */}
                <div className="inline-flex p-1 rounded-xl bg-soft self-start">
                  <button
                    type="button"
                    onClick={() => {
                      setTrackerMode('ai-flow');
                      setActivePipelineIdx(2);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      trackerMode === 'ai-flow'
                        ? 'bg-card text-brand-deep shadow-xs'
                        : 'text-ink-muted hover:text-brand-deep'
                    }`}
                  >
                    Aliran Kerja AI
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTrackerMode('order');
                      setActivePipelineIdx(2);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      trackerMode === 'order'
                        ? 'bg-card text-brand-deep shadow-xs'
                        : 'text-ink-muted hover:text-brand-deep'
                    }`}
                  >
                    Pesanan QR
                  </button>
                </div>
              </div>

              {/* Profil Pengasas & Sokongan Terus */}
              <div className="flex items-center justify-between gap-4 rounded-2xl bg-canvas border border-hairline p-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-hairline shrink-0">
                    <VisualFallback
                      src={FOUNDER_IMAGE_URL}
                      alt="Cikgu Fed"
                      title="Cikgu Fed"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-brand-deep truncate">{siteSettings.founderName}</p>
                    <p className="text-xs text-ink-muted truncate">
                      Pengasas &amp; Pembina Sistem · {siteSettings.businessName}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`mailto:${siteSettings.contactEmail}`}
                    aria-label="Hantar e-mel kepada Cikgu Fed"
                    className="w-10 h-10 rounded-full bg-brand-soft text-brand-deep hover:bg-brand hover:text-on-brand flex items-center justify-center transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp Cikgu Fed"
                    className="w-10 h-10 rounded-full bg-brand text-on-brand hover:bg-brand-hover flex items-center justify-center transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* 4 Langkah Kemajuan Mendatar */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-brand-deep">
                    {trackerSteps[activePipelineIdx].title}
                  </p>
                  <p className="text-xs font-medium text-brand-accent">
                    Langkah {activePipelineIdx + 1} daripada 4
                  </p>
                </div>

                <div className="relative grid grid-cols-4 gap-2 pt-2">
                  <div className="absolute top-6 left-[12%] right-[12%] border-t-2 border-dashed border-muted-border pointer-events-none" />
                  {trackerSteps.map((step, idx) => {
                    const reached = idx <= activePipelineIdx;
                    return (
                      <button
                        key={step.title}
                        type="button"
                        onClick={() => setActivePipelineIdx(idx)}
                        className="relative z-10 flex flex-col items-center text-center space-y-2 group"
                      >
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                            reached
                              ? 'bg-brand text-on-brand shadow-xs'
                              : 'bg-card border border-muted-border text-ink-muted group-hover:border-brand-accent'
                          }`}
                        >
                          {idx < activePipelineIdx ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <span className="font-mono-num">{idx + 1}</span>
                          )}
                        </span>
                        <span
                          className={`text-[11px] font-semibold leading-tight ${
                            reached ? 'text-brand-deep' : 'text-ink-muted'
                          }`}
                        >
                          {step.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Visual Laluan Seni Bina Digital di Bahagian Bawah Kad */}
              <div className="rounded-2xl border border-hairline bg-canvas bg-tech-dots p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-brand-deep">
                    {trackerSteps[activePipelineIdx].detail}
                  </span>
                  <span className="font-mono-num text-brand-accent">
                    {trackerMode === 'ai-flow' ? 'Super Smart OMR & Kit PdP' : 'Supabase + Telegram'}
                  </span>
                </div>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 520 72"
                  className="w-full h-16 text-brand-accent"
                  fill="none"
                >
                  <path
                    d="M36 48 C 130 12, 210 62, 310 26 C 390 4, 440 42, 484 34"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeDasharray="5 5"
                  />
                  <circle cx="36" cy="48" r="7" fill="var(--brand-primary)" />
                  <circle cx="195" cy="39" r="6" fill="var(--brand-accent)" />
                  <circle cx="330" cy="22" r="6" fill="var(--brand-accent)" />
                  <circle cx="484" cy="34" r="8" fill="var(--brand-deep)" />
                </svg>
                <p className="text-xs text-ink-secondary">
                  {siteSettings.locationLabel} · {siteSettings.businessName}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. JALUR PENUH GELAP BERJENAMA (ANCHOR KEUPAYAAN PLATFORM) */}
      <section className="relative bg-brand-deep text-white py-12 overflow-hidden">
        <div className="absolute inset-0 bg-tech-grid opacity-20 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
          <div className="text-center space-y-1">
            <p className="font-sans-ui text-sm font-semibold text-brand-highlight-muted">
              Ekosistem Teknologi AI &amp; Pendidikan Digital Bersepadu
            </p>
            <div className="mx-auto w-24 h-px bg-white/25" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Layers,
                value: `${products.length} Produk Sampel`,
                label: 'Kit PdP, Prompt & Perniagaan MYR',
              },
              {
                icon: Cpu,
                value: `${applications.length} Aplikasi Web AI`,
                label: 'Teachly Art Aid, Super Smart OMR & Lain',
              },
              {
                icon: GraduationCap,
                value: `${courses.length} Kursus Akademi`,
                label: 'Vibe Coding, Pendidik & Automasi',
              },
              {
                icon: Bot,
                value: 'QR & Telegram Bot',
                label: 'Simpanan Supabase & Notifikasi Terus',
              },
            ].map((stat) => (
              <div key={stat.value} className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                  <stat.icon className="w-5 h-5 text-brand-highlight" />
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-white leading-tight">{stat.value}</p>
                  <p className="text-xs text-brand-highlight-muted/85 mt-0.5">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PRODUK DIGITAL PILIHAN (3-KOLUM) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-brand-accent mb-1.5">Kedai Digital · Katalog Sampel</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-deep">
              Produk Digital Pilihan
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="text-sm font-semibold text-brand-accent hover:underline whitespace-nowrap self-start sm:self-auto"
          >
            Lihat Semua Produk &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map((product) => (
            <article
              key={product.id}
              className="group ai-card-elevated rounded-2xl overflow-hidden flex flex-col hover:-translate-y-0.5"
            >
              <button
                type="button"
                onClick={() => navigate('product-detail', { productId: product.id })}
                className="aspect-[4/3] w-full overflow-hidden bg-soft text-left"
              >
                <VisualFallback
                  src={product.previewImageUrl}
                  alt={product.title}
                  title={product.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </button>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-ink-muted">
                    {product.categoryName}
                    {product.isBestseller ? ' · Terlaris' : ''}
                    {' · Sampel'}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('product-detail', { productId: product.id })}
                    className="text-left"
                  >
                    <h3 className="font-display text-lg font-bold text-brand-deep group-hover:text-brand-accent transition-colors">
                      {product.title}
                    </h3>
                  </button>
                  <p className="text-sm text-ink-secondary line-clamp-2">{product.shortDescription}</p>
                </div>

                <div className="pt-4 border-t border-soft flex items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-num text-lg font-bold text-brand-deep">
                      RM {product.priceMyr.toFixed(2)}
                    </span>
                    {product.compareAtPriceMyr && (
                      <span className="font-mono-num text-xs text-ink-muted line-through">
                        RM {product.compareAtPriceMyr.toFixed(2)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(product)}
                    className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Tambah ke Troli
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6. APLIKASI AI, AKADEMI & PENYELESAIAN KORPORAT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-brand-accent mb-1.5">Ekosistem Perisian &amp; Latihan</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-deep">
              Aplikasi AI Khusus untuk Pendidik &amp; Sekolah
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('apps')}
            className="text-sm font-semibold text-brand-accent hover:underline whitespace-nowrap self-start sm:self-auto"
          >
            Terokai Kesemua 5 Aplikasi &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {featuredApps.map((appItem, idx) => (
            <div
              key={appItem.id}
              className="ai-card-elevated rounded-2xl p-6 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand-deep flex items-center justify-center shrink-0">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-medium text-ink-muted">
                    0{idx + 1}. {appItem.category}
                  </p>
                </div>
                <h3 className="font-display text-xl font-bold text-brand-deep">{appItem.name}</h3>
                <p className="text-sm text-ink-secondary leading-relaxed">{appItem.tagline}</p>
                <ul className="space-y-2 pt-1 text-xs text-ink-secondary">
                  {appItem.features.slice(0, 3).map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-soft flex items-center justify-between">
                <span className="font-mono-num text-sm font-bold text-brand-deep">
                  Dari RM {appItem.monthlyPriceMyr}/bln
                </span>
                <button
                  type="button"
                  onClick={() => navigate('apps', { appId: appItem.id })}
                  className="text-xs font-semibold text-brand-accent hover:underline whitespace-nowrap"
                >
                  Buka Pratonton &rarr;
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
          <div className="lg:col-span-6 card-elevated rounded-2xl p-7 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-brand-accent">Akademi AI</p>
              <h3 className="font-display text-2xl font-bold text-brand-deep">
                Kursus AI &amp; Bengkel Vibe Coding
              </h3>
              <p className="text-sm text-ink-secondary">
                Kohort praktikal untuk guru Malaysia, pencipta digital, dan usahawan PKS.
              </p>
            </div>
            <div className="divide-y divide-soft">
              {featuredCourses.map((course) => (
                <div key={course.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-ink-muted">{course.track}</p>
                    <p className="text-sm font-semibold text-brand-deep truncate">{course.title}</p>
                  </div>
                  <span className="font-mono-num text-sm font-bold text-brand-accent shrink-0">
                    RM {course.priceMyr}
                  </span>
                </div>
              ))}
            </div>
            <div>
              <button
                type="button"
                onClick={() => navigate('academy')}
                className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-semibold transition-colors"
              >
                Terokai Akademi AI
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 card-elevated rounded-2xl p-7 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-brand-accent">Penyelesaian Korporat</p>
              <h3 className="font-display text-2xl font-bold text-brand-deep">
                Papan Pemuka Sekolah &amp; Automasi Perniagaan
              </h3>
              <p className="text-sm text-ink-secondary">
                Sistem web tersuai, pengurusan data Supabase, dan latihan dalaman organisasi.
              </p>
            </div>
            <div className="divide-y divide-soft">
              {DEMO_CORPORATE_PACKAGES.map((pkg, i) => (
                <div key={pkg.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-ink-muted">0{i + 1}. {pkg.audience}</p>
                    <p className="text-sm font-semibold text-brand-deep truncate">{pkg.title}</p>
                  </div>
                  <span className="font-mono-num text-sm font-semibold text-brand-deep shrink-0">
                    Dari RM {pkg.startingPriceMyr.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
            <div>
              <button
                type="button"
                onClick={() => navigate('corporate')}
                className="px-5 py-2.5 rounded-xl border border-brand-accent text-brand-deep hover:bg-brand hover:border-brand hover:text-on-brand text-xs font-semibold transition-colors"
              >
                Mohon Sebut Harga Korporat
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. RUANGAN TESTIMONI DISAHKAN */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-deep">
            Ruangan Maklum Balas &amp; Testimoni Disahkan
          </h2>
          <p className="text-sm text-ink-muted">
            Dikhaskan hanya untuk ulasan nyata daripada pendidik, sekolah, dan klien PKS Malaysia.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-dashed border-muted-border bg-card p-6 space-y-2">
            <p className="text-xs font-semibold text-brand-accent">Maklum Balas Pendidik &amp; Sekolah</p>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Slot ini disediakan untuk perkongsian rasmi daripada guru dan kepimpinan sekolah
              Malaysia yang menggunakan kit PdP dan aplikasi AI K.E Digital Solutions.
            </p>
          </div>
          <div className="rounded-2xl border border-dashed border-muted-border bg-card p-6 space-y-2">
            <p className="text-xs font-semibold text-brand-accent">Kajian Kes Korporat &amp; PKS</p>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Slot ini disediakan untuk rekod hasil projek sistem automasi, papan pemuka sekolah,
              dan kandungan Studio Kreatif AI bersama pelanggan sebenar.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
