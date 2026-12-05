import React from 'react';
import { Award, Compass, Presentation, ArrowRight } from 'lucide-react';
import { FOUNDER_IMAGE_URL } from '../data/demoData.ts';
import { useHub } from '../context/HubContext.tsx';
import { VisualFallback } from '../components/VisualFallback.tsx';

export const AboutPage: React.FC = () => {
  const { navigate } = useHub();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Profil Pengasas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-5">
          <div className="card-elevated rounded-2xl overflow-hidden h-full min-h-[380px]">
            <VisualFallback
              src={FOUNDER_IMAGE_URL}
              alt="Cikgu Fed — Pengasas dan Pendidik Digital K.E Digital Solutions"
              title="Cikgu Fed"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
          <p className="text-xs font-semibold text-brand-accent">Pengasas &amp; Pendidik Digital</p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-deep headline-balance">
            Kenali Cikgu Fed — Merapatkan Pendidikan Malaysia &amp; Kejuruteraan AI Terapan
          </h1>
          <p className="text-base text-ink-secondary leading-relaxed">
            Cikgu Fed mengasaskan K.E Digital Solutions dengan misi yang jelas: melengkapkan guru
            Malaysia, sekolah, pencipta solo, dan pemilik perniagaan dengan alatan digital serta
            aliran kerja AI praktikal yang menjimatkan masa dan menghasilkan impak nyata.
          </p>
          <p className="text-sm text-ink-muted leading-relaxed">
            Menggabungkan pengalaman pedagogi bilik darjah bersama reka bentuk perisian AI moden,
            usaha beliau merangkumi kit pendidik dwibahasa, aplikasi semakan &amp; pelaporan
            automatik (Teachly Art Aid, Super Smart OMR), kohort Vibe Coding, serta sistem automasi
            PKS yang disesuaikan mengikut keperluan tempatan.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              type="button"
              onClick={() => navigate('corporate')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-sm font-semibold transition-colors"
            >
              <span>Jemput untuk Latihan atau Konsultasi</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="px-6 py-3 rounded-xl border border-hairline bg-card hover:border-brand-accent text-sm font-semibold text-brand-deep transition-colors"
            >
              Hubungi Terus
            </button>
          </div>
        </div>
      </div>

      {/* Kepakaran & Pengalaman */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-elevated rounded-2xl p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand-deep flex items-center justify-center">
            <Compass className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-brand-deep">
            Kepakaran Pendidikan Digital
          </h2>
          <p className="text-sm text-ink-secondary leading-relaxed">
            Pemahaman mendalam mengenai realiti bilik darjah KSSR/KSSM Malaysia, pentaksiran PBD,
            aliran kerja RPH, dan peningkatan kemahiran digital guru secara praktikal.
          </p>
        </div>
        <div className="card-elevated rounded-2xl p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand-deep flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-brand-deep">
            Pembina Produk AI &amp; SaaS
          </h2>
          <p className="text-sm text-ink-secondary leading-relaxed">
            Mereka bentuk aplikasi web berfokus—daripada Teachly Art Aid hingga Super Smart OMR—yang
            menyelesaikan masalah harian pengguna sebenar tanpa kerumitan.
          </p>
        </div>
        <div className="card-elevated rounded-2xl p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand-deep flex items-center justify-center">
            <Presentation className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-brand-deep">
            Ceramah &amp; Bengkel Latihan
          </h2>
          <p className="text-sm text-ink-secondary leading-relaxed">
            Menyampaikan bengkel dwibahasa tentang produktiviti AI untuk sekolah, Vibe Coding untuk
            pembina aplikasi, dan automasi aliran kerja untuk PKS Malaysia.
          </p>
        </div>
      </div>

      {/* Peta Jalan Inovasi */}
      <section className="card-elevated rounded-2xl p-8 space-y-6">
        <h2 className="font-display text-2xl font-bold text-brand-deep">
          Perjalanan Inovasi Digital
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <p className="font-mono-num text-xs font-semibold text-brand-accent">Fasa 01 · Kit Pendidik</p>
            <h3 className="font-display text-base font-bold text-brand-deep">
              Templat Bilik Darjah Setempat
            </h3>
            <p className="text-sm text-ink-muted">
              Bermula dengan menyelesaikan cabaran dokumentasi harian guru melalui templat RPH,
              PBD, dan panduan prompt AI dwibahasa.
            </p>
          </div>
          <div className="space-y-2">
            <p className="font-mono-num text-xs font-semibold text-brand-accent">Fasa 02 · Perisian AI Terapan</p>
            <h3 className="font-display text-base font-bold text-brand-deep">
              Rangkaian Aplikasi Mikro-SaaS
            </h3>
            <p className="text-sm text-ink-muted">
              Berkembang kepada pembangunan aplikasi web khusus termasuk Teachly Art Aid, Super
              Smart OMR, dan AI Report Generator.
            </p>
          </div>
          <div className="space-y-2">
            <p className="font-mono-num text-xs font-semibold text-brand-accent">Fasa 03 · Hab Digital 2027</p>
            <h3 className="font-display text-base font-bold text-brand-deep">
              E-Dagang, Akademi &amp; B2B Bersepadu
            </h3>
            <p className="text-sm text-ink-muted">
              Menyatukan perdagangan digital, kohort Akademi AI, penerbitan Studio Kreatif, dan
              automasi korporat di bawah K.E Digital Solutions.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
