import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, ArrowUpRight } from 'lucide-react';
import { useHub } from '../context/HubContext.tsx';
import { DEMO_CORPORATE_PACKAGES, DEMO_CORPORATE_PORTFOLIO } from '../data/demoData.ts';

const CORPORATE_SERVICES = [
  {
    num: '01',
    title: 'Konsultasi AI',
    desc: 'Pelan hala tuju pelaksanaan AI praktikal, semakan aliran kerja mesra PDPA, dan perancangan seni bina LLM untuk pasukan Malaysia.',
  },
  {
    num: '02',
    title: 'Pembangunan Papan Pemuka Sekolah',
    desc: 'Portal pentadbiran berasaskan peranan untuk kehadiran, penjejakan PBD, rekod kokurikulum, dan pelaporan pengurusan sekolah.',
  },
  {
    num: '03',
    title: 'Aplikasi Web Perniagaan',
    desc: 'Portal penuh React, TypeScript, Node.js, dan Supabase PostgreSQL yang dibina khusus untuk PKS serta penyedia latihan.',
  },
  {
    num: '04',
    title: 'Automasi Aliran Kerja',
    desc: 'Penghalaan prospek automatik, penyediaan sebut harga, notifikasi Telegram Bot, dan saluran penjanaan dokumen.',
  },
  {
    num: '05',
    title: 'Sistem Pangkalan Data & Pelaporan',
    desc: 'Skema PostgreSQL ternormal dengan Row Level Security, jejak audit, dan pelaporan operasi MYR automatik.',
  },
  {
    num: '06',
    title: 'Latihan & Bengkel AI',
    desc: 'Sesi latihan korporat dan fakulti secara dalaman yang dikendalikan oleh Cikgu Fed dalam Bahasa Melayu atau Inggeris.',
  },
];

export const CorporateSolutionsPage: React.FC = () => {
  const { siteSettings, addInquiryRecord, showToast } = useHub();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [servicePackage, setServicePackage] = useState(DEMO_CORPORATE_PACKAGES[0].title);
  const [budgetRange, setBudgetRange] = useState('RM 3,000 - RM 7,000');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  const whatsappUrl = `https://wa.me/${siteSettings.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    'Salam Cikgu Fed, organisasi kami berminat untuk berbincang mengenai Penyelesaian Korporat AI / Sebut Harga.'
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmittedNotice(null);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inquiryType: 'corporate',
          fullName,
          email,
          phone,
          organization,
          servicePackage,
          budgetRange,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Sila semak maklumat borang anda.');
      } else {
        addInquiryRecord(data.inquiry);
        setSubmittedNotice(data.telegram?.message || 'Pertanyaan sebut harga telah direkodkan.');
        setFullName('');
        setEmail('');
        setPhone('');
        setOrganization('');
        setMessage('');
        showToast('Permintaan sebut harga telah dihantar.');
      }
    } catch {
      showToast('Gagal menghantar permintaan sebut harga.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-hairline pb-8">
        <div className="space-y-3">
          <p className="text-xs font-semibold text-brand-accent">Penyelesaian Korporat &amp; Institusi</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-brand-deep headline-balance">
            Kejuruteraan Sistem, Automasi &amp; Latihan AI Institusi
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary max-w-2xl">
            Membantu sekolah Malaysia, institusi pendidikan, PKS, dan pasukan korporat dengan seni
            bina perisian bertaraf komersial serta pemerkasaan kemahiran staf.
          </p>
        </div>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-sm font-semibold whitespace-nowrap self-start transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Konsultasi Terus WhatsApp</span>
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>

      {/* 6 Tonggak Perkhidmatan */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl font-bold text-brand-deep">Keupayaan Perkhidmatan Teras</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CORPORATE_SERVICES.map((srv) => (
            <div key={srv.num} className="card-elevated rounded-2xl p-6 space-y-3">
              <p className="font-mono-num text-xs font-semibold text-brand-accent">{srv.num}. Bidang Perkhidmatan</p>
              <h3 className="font-display text-lg font-bold text-brand-deep">{srv.title}</h3>
              <p className="text-sm text-ink-secondary leading-relaxed">{srv.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pakej Perkhidmatan */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-brand-deep">Pakej Penglibatan Berstruktur</h2>
          <p className="text-xs text-ink-muted">Harga rujukan sampel dalam MYR · Skop tersuai disebut mengikut keperluan</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {DEMO_CORPORATE_PACKAGES.map((pkg, idx) => (
            <div
              key={pkg.id}
              className={`rounded-2xl border p-7 flex flex-col justify-between space-y-6 ${
                idx === 1
                  ? 'border-brand-accent bg-brand-soft/65 shadow-sm'
                  : 'border-hairline bg-card'
              }`}
            >
              <div className="space-y-3">
                <p className="text-xs font-medium text-ink-muted">{pkg.audience}</p>
                <h3 className="font-display text-xl font-bold text-brand-deep">{pkg.title}</h3>
                <div className="pt-2 flex items-baseline gap-2">
                  <span className="font-mono-num text-2xl font-bold text-brand-deep">
                    Dari RM {pkg.startingPriceMyr.toLocaleString()}
                  </span>
                  <span className="text-xs text-ink-muted">· {pkg.timelineLabel}</span>
                </div>
                <ul className="space-y-2.5 pt-3 text-sm text-ink-secondary">
                  {pkg.deliverables.map((del) => (
                    <li key={del} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
                      <span>{del}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  setServicePackage(pkg.title);
                  document.getElementById('corporate-quote-form')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-colors ${
                  idx === 1
                    ? 'bg-brand hover:bg-brand-hover text-on-brand'
                    : 'border border-hairline bg-card text-brand-deep hover:border-brand-accent'
                }`}
              >
                Pilih untuk Sebut Harga
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Portfolio Projek */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl font-bold text-brand-deep">Portfolio Seni Bina &amp; Penyampaian (Konsep Sampel)</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEMO_CORPORATE_PORTFOLIO.map((proj) => (
            <div key={proj.id} className="card-elevated rounded-2xl p-6 space-y-3">
              <p className="text-xs font-semibold text-brand-accent">{proj.sector}</p>
              <h3 className="font-display text-lg font-bold text-brand-deep">{proj.title}</h3>
              <p className="text-sm text-ink-secondary">{proj.scope}</p>
              <p className="text-xs text-ink-muted pt-3 border-t border-soft">{proj.outcome}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Borang Permintaan Sebut Harga */}
      <section id="corporate-quote-form" className="card-elevated rounded-2xl p-7 sm:p-10">
        <div className="max-w-3xl space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-brand-accent">Permintaan Sebut Harga &amp; Cadangan</p>
            <h2 className="font-display text-2xl font-bold text-brand-deep">
              Mohon Cadangan Tersuai untuk Korporat atau Sekolah
            </h2>
            <p className="text-sm text-ink-secondary">
              Hantar keperluan organisasi anda di bawah. Pertanyaan direkodkan ke Konsol Pentadbir
              dan dihantar terus melalui notifikasi Telegram Bot.
            </p>
          </div>

          {submittedNotice && (
            <div className="rounded-xl border border-brand-accent/30 bg-brand-soft p-5 space-y-1.5">
              <p className="text-sm font-semibold text-brand-deep">
                Permintaan Sebut Harga Diterima
              </p>
              <p className="text-xs text-ink-secondary">{submittedNotice}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Nama Pegawai / Pemohon</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama penuh"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">E-mel Rasmi / Sekolah</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@organisasi.my"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">No. Telefon / WhatsApp</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+6012-3456789"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Nama Sekolah / Syarikat</label>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Nama organisasi"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Pakej / Perkhidmatan Utama</label>
                <select
                  value={servicePackage}
                  onChange={(e) => setServicePackage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                >
                  {DEMO_CORPORATE_PACKAGES.map((p) => (
                    <option key={p.id} value={p.title}>{p.title}</option>
                  ))}
                  <option value="Konsultasi / Latihan Tersuai">Konsultasi / Latihan Tersuai</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Anggaran Bajet (MYR)</label>
                <select
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                >
                  <option value="Bawah RM 3,000">Bawah RM 3,000</option>
                  <option value="RM 3,000 - RM 7,000">RM 3,000 - RM 7,000</option>
                  <option value="RM 7,000 - RM 15,000">RM 7,000 - RM 15,000</option>
                  <option value="Melebihi RM 15,000">Melebihi RM 15,000</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">Keperluan Projek &amp; Garis Masa</label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Terangkan aliran kerja, bilangan staf/murid, atau sasaran tarikh pelancaran..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-60 text-on-brand text-sm font-semibold transition-colors"
            >
              {submitting ? 'Menghantar Permintaan...' : 'Hantar Permintaan Sebut Harga'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
