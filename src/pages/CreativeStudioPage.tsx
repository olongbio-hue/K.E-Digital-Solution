import React, { useMemo, useState } from 'react';
import { Film, Sparkles, Image as ImageIcon } from 'lucide-react';
import { DEMO_STUDIO_WORKS } from '../data/demoData.ts';
import { useHub } from '../context/HubContext.tsx';
import { VisualFallback } from '../components/VisualFallback.tsx';

const STUDIO_SERVICES = [
  { id: 'AI Video Production', label: 'Penerbitan Video AI' },
  { id: 'AI Promotional Content', label: 'Kandungan Promosi AI' },
  { id: 'Graphic Design', label: 'Reka Bentuk Grafik' },
  { id: 'Digital Posters', label: 'Poster Digital' },
  { id: 'AI Animation', label: 'Animasi AI' },
  { id: 'Social Media', label: 'Media Sosial' },
] as const;

export const CreativeStudioPage: React.FC = () => {
  const { addInquiryRecord, showToast } = useHub();
  const [activeDiscipline, setActiveDiscipline] = useState<string>('All');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [servicePackage, setServicePackage] = useState<string>('Penerbitan Video AI');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filteredWorks = useMemo(() => {
    if (activeDiscipline === 'All') return DEMO_STUDIO_WORKS;
    return DEMO_STUDIO_WORKS.filter((w) => w.discipline === activeDiscipline);
  }, [activeDiscipline]);

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inquiryType: 'creative_studio',
          fullName,
          email,
          servicePackage,
          budgetRange: 'Taklimat Kreatif',
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Sila semak butiran ringkasan projek anda.');
      } else {
        addInquiryRecord(data.inquiry);
        setFullName('');
        setEmail('');
        setMessage('');
        showToast('Pertanyaan Studio Kreatif telah dihantar.');
      }
    } catch {
      showToast('Gagal menghantar pertanyaan kreatif.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <div className="space-y-3 border-b border-hairline pb-8">
        <p className="text-xs font-semibold text-brand-accent">Studio Kreatif AI</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-brand-deep headline-balance">
          Penerbitan Video AI, Poster &amp; Visual Kempen Berimpak Tinggi
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary max-w-2xl">
          Menggabungkan pengarahan kreatif tempatan bersama aliran kerja visual AI moden untuk
          pelancaran produk, majlis rasmi sekolah, kempen korporat, dan penceritaan media sosial.
        </p>
      </div>

      {/* 6 Disiplin Studio */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {[
          { icon: Film, title: 'Penerbitan Video AI', detail: 'Filem pelancaran jenama, kisah pengasas, dan video suara latar dwibahasa.' },
          { icon: Sparkles, title: 'Kandungan Promosi AI', detail: 'Video acah promosi berkejelasan tinggi yang direka khusus untuk kempen Malaysia.' },
          { icon: ImageIcon, title: 'Reka Bentuk Grafik', detail: 'Sistem identiti visual korporat, dek pembentangan, dan kit jenama yang kemas.' },
          { icon: ImageIcon, title: 'Poster Digital', detail: 'Poster ucaptama, seminar, dan program sekolah sedia untuk cetakan serta media sosial.' },
          { icon: Film, title: 'Animasi AI', detail: 'Video penerangan produk dan urutan grafik gerak pendidikan.' },
          { icon: Sparkles, title: 'Penciptaan Kandungan Media Sosial', detail: 'Pek aset karusel, reels, dan kempen bulanan yang tersusun.' },
        ].map((item) => (
          <div key={item.title} className="card-elevated rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand-deep flex items-center justify-center">
              <item.icon className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-brand-deep">{item.title}</h2>
            <p className="text-sm text-ink-secondary">{item.detail}</p>
          </div>
        ))}
      </div>

      {/* Penapis & Galeri Portfolio */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-brand-deep">
            Galeri Portfolio (Konsep Sampel)
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveDiscipline('All')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                activeDiscipline === 'All'
                  ? 'bg-brand text-on-brand'
                  : 'bg-card border border-hairline text-ink-secondary hover:text-brand-deep'
              }`}
            >
              Semua
            </button>
            {STUDIO_SERVICES.map((disc) => (
              <button
                key={disc.id}
                type="button"
                onClick={() => setActiveDiscipline(disc.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeDiscipline === disc.id
                    ? 'bg-brand text-on-brand'
                    : 'bg-card border border-hairline text-ink-secondary hover:text-brand-deep'
                }`}
              >
                {disc.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredWorks.map((work) => (
            <article key={work.id} className="card-elevated rounded-2xl overflow-hidden">
              <div className="aspect-[16/9] bg-soft">
                <VisualFallback
                  src={work.previewImageUrl}
                  alt={work.title}
                  title={work.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 space-y-2">
                <p className="text-xs font-semibold text-brand-accent">
                  {STUDIO_SERVICES.find((s) => s.id === work.discipline)?.label || work.discipline} · {work.deliverableFormat}
                </p>
                <h3 className="font-display text-xl font-bold text-brand-deep">{work.title}</h3>
                <p className="text-sm text-ink-muted">{work.clientContext}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Borang Tempahan Kreatif */}
      <section className="card-elevated rounded-2xl p-7 sm:p-10">
        <form onSubmit={handleInquiry} className="max-w-2xl space-y-4">
          <p className="text-xs font-semibold text-brand-accent">Pertanyaan Perkhidmatan Kreatif</p>
          <h2 className="font-display text-2xl font-bold text-brand-deep">
            Tempah Taklimat Penerbitan Kreatif
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">Nama Anda</label>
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
              <label className="block text-xs font-medium text-ink-secondary mb-1">E-mel</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="anda@jenama.my"
                className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Bidang Kreatif</label>
            <select
              value={servicePackage}
              onChange={(e) => setServicePackage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
            >
              {STUDIO_SERVICES.map((s) => (
                <option key={s.id} value={s.label}>{s.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Ringkasan Kempen &amp; Matlamat Hasil</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Kongsi sasaran audiens, nisbah paparan, bahasa (BM/EN), dan tarikh akhir..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-60 text-on-brand text-sm font-semibold transition-colors"
          >
            {submitting ? 'Menghantar...' : 'Hantar Pertanyaan Kreatif'}
          </button>
        </form>
      </section>
    </div>
  );
};
