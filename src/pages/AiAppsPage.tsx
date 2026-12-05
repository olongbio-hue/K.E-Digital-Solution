import React, { useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Cpu,
  Database,
  FileSpreadsheet,
  Play,
  Shield,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { useHub } from '../context/HubContext.tsx';
import { VisualFallback } from '../components/VisualFallback.tsx';

export const AiAppsPage: React.FC = () => {
  const { applications, selectedAppId, setSelectedAppId, navigate, showToast } = useHub();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [demoPreviewApp, setDemoPreviewApp] = useState<string | null>(applications[0]?.id || null);

  const [sampleTopic, setSampleTopic] = useState('Pendidikan Seni Visual Tahun 5 — Corak Batik');
  const [artMedium, setArtMedium] = useState<'Batik & Corak' | 'Poster Digital' | 'Lukisan Perspektif'>('Batik & Corak');
  const [sampleOmrCount, setSampleOmrCount] = useState(40);
  const [reportBand, setReportBand] = useState<'TP3' | 'TP4' | 'TP5' | 'TP6'>('TP5');
  const [dashboardView, setDashboardView] = useState<'Kehadiran' | 'Pentaksiran PBD' | 'Kokurikulum'>('Pentaksiran PBD');
  const [quizFormat, setQuizFormat] = useState<'Kuiz Kilat Kelas' | 'Padanan Kad' | 'Cabaran Pasukan'>('Kuiz Kilat Kelas');

  const activeApp = applications.find((a) => a.id === selectedAppId) || applications[0];

  const handleRequestTrial = (appName: string) => {
    showToast(`Permintaan akses percubaan direkodkan untuk ${appName}. Sambungkan Supabase Auth untuk mengaktifkan akaun sebenar.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-hairline pb-8">
        <div className="space-y-3">
          <p className="text-xs font-semibold text-brand-accent">Rangkaian Aplikasi &amp; Alatan AI</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-brand-deep headline-balance">
            Lima Aplikasi AI Khusus untuk Pendidik &amp; Sekolah
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary max-w-2xl">
            Setiap aplikasi dibina untuk pengesahan Supabase berbilang pengguna, panggilan API
            pelayan yang selamat, serta pelan langganan MYR yang jelas.
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-full bg-card border border-hairline shadow-xs self-start">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
              billingCycle === 'monthly'
                ? 'bg-brand text-on-brand'
                : 'text-ink-secondary hover:text-brand-deep'
            }`}
          >
            Pelan Bulanan
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('annual')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
              billingCycle === 'annual'
                ? 'bg-brand text-on-brand'
                : 'text-ink-secondary hover:text-brand-deep'
            }`}
          >
            Tahunan (Jimat 2 Bulan)
          </button>
        </div>
      </div>

      {/* Tab Penukar Aplikasi */}
      <div className="flex flex-wrap gap-2">
        {applications.map((app) => (
          <button
            key={app.id}
            type="button"
            onClick={() => {
              setSelectedAppId(app.id);
              setDemoPreviewApp(app.id);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              activeApp.id === app.id
                ? 'bg-brand text-on-brand font-semibold'
                : 'bg-card border border-hairline text-ink-secondary hover:text-brand-deep'
            }`}
          >
            <Cpu className={`w-3.5 h-3.5 ${activeApp.id === app.id ? 'opacity-90' : 'text-brand-accent'}`} />
            <span>{app.name}</span>
          </button>
        ))}
      </div>

      {/* Paparan Terperinci Aplikasi Aktif */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden border border-hairline bg-card shadow-sm">
            <VisualFallback
              src={activeApp.previewImageUrl}
              alt={`Pratonton ruang kerja ${activeApp.name}`}
              title={activeApp.name}
              className="w-full h-full object-cover"
            />
          </div>

          {demoPreviewApp === activeApp.id && (
            <div className="card-elevated rounded-2xl overflow-hidden border-brand-accent/35">
              <div className="px-6 py-4 bg-tech-dots border-b border-hairline flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-brand text-on-brand flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-brand-deep">
                      Ruang Kerja Demo Interaktif — {activeApp.name}
                    </h3>
                    <p className="text-[11px] text-ink-muted">Simulasi struktur input &amp; output AI</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-brand-accent">Mod Pratonton</span>
              </div>

              <div className="p-6 space-y-4">
                {activeApp.slug === 'super-smart-omr' && (
                  <div className="space-y-3 text-sm text-ink-secondary">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-ink-muted mr-1">Bilangan Soalan:</span>
                      {[20, 40, 60].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setSampleOmrCount(num)}
                          className={`px-3 py-1 rounded-full text-xs font-mono-num font-semibold ${
                            sampleOmrCount === num
                              ? 'bg-brand text-on-brand'
                              : 'border border-hairline text-ink-secondary'
                          }`}
                        >
                          {num} S
                        </button>
                      ))}
                    </div>
                    <div className="rounded-xl border border-hairline ai-surface-gradient p-4 font-mono-num text-xs space-y-1.5">
                      <p className="text-brand-deep font-semibold">Templat OMR Sedia: Helaian Objektif {sampleOmrCount}-Soalan</p>
                      <p>Sampel Murid: NUR ALYA (4B) · Ditanda: {sampleOmrCount}/{sampleOmrCount} · Perlu Semakan: 1 (S14)</p>
                      <p className="text-ink-muted">Format eksport disediakan: Buku Markah CSV, Analisis Item XLSX</p>
                    </div>
                  </div>
                )}

                {activeApp.slug === 'teachly-art-aid' && (
                  <div className="space-y-3 text-sm text-ink-secondary">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-ink-muted mr-1">Bidang Seni:</span>
                      {(['Batik & Corak', 'Poster Digital', 'Lukisan Perspektif'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setArtMedium(m)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            artMedium === m
                              ? 'bg-brand text-on-brand'
                              : 'border border-hairline text-ink-secondary'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={sampleTopic}
                      onChange={(e) => setSampleTopic(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-canvas border border-hairline text-sm text-brand-deep focus:outline-none focus:border-brand-accent"
                    />
                    <div className="rounded-xl border border-hairline ai-surface-gradient p-4 text-xs space-y-1.5">
                      <p className="text-brand-deep font-semibold">
                        Rangka PdP ({artMedium}): {sampleTopic}
                      </p>
                      <p>1. Pengenalan Motif &amp; Elemen Seni Visual (15 minit)</p>
                      <p>2. Panduan Langkah Teknikal &amp; Bahan Boleh Ubah Suai (30 minit)</p>
                      <p>3. Rubrik Pentaksiran Kreativiti &amp; Kekemasan (TP1–TP6)</p>
                    </div>
                  </div>
                )}

                {activeApp.slug === 'ai-report-generator' && (
                  <div className="space-y-3 text-sm text-ink-secondary">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-ink-muted mr-1">Tahap Penguasaan:</span>
                      {(['TP3', 'TP4', 'TP5', 'TP6'] as const).map((tp) => (
                        <button
                          key={tp}
                          type="button"
                          onClick={() => setReportBand(tp)}
                          className={`px-3 py-1 rounded-full text-xs font-mono-num font-semibold ${
                            reportBand === tp
                              ? 'bg-brand text-on-brand'
                              : 'border border-hairline text-ink-secondary'
                          }`}
                        >
                          {tp}
                        </button>
                      ))}
                    </div>
                    <div className="rounded-xl border border-hairline ai-surface-gradient p-4 text-xs space-y-2">
                      <p className="text-brand-deep font-semibold">
                        Draf Ulasan PBD Dwibahasa (Tahap {reportBand})
                      </p>
                      <p>
                        BM: Murid menunjukkan penguasaan {reportBand} yang konsisten dalam tugasan
                        berstruktur serta mampu mengaplikasikan konsep utama dengan bimbingan minimum.
                      </p>
                      <p className="text-ink-muted">
                        EN: The student demonstrates consistent {reportBand} mastery across structured
                        assessments and communicates ideas clearly.
                      </p>
                    </div>
                  </div>
                )}

                {activeApp.slug === 'school-dashboard-starter' && (
                  <div className="space-y-3 text-sm text-ink-secondary">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-ink-muted mr-1">Paparan Modul:</span>
                      {(['Kehadiran', 'Pentaksiran PBD', 'Kokurikulum'] as const).map((view) => (
                        <button
                          key={view}
                          type="button"
                          onClick={() => setDashboardView(view)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            dashboardView === view
                              ? 'bg-brand text-on-brand'
                              : 'border border-hairline text-ink-secondary'
                          }`}
                        >
                          {view}
                        </button>
                      ))}
                    </div>
                    <div className="rounded-xl border border-hairline ai-surface-gradient p-4 font-mono-num text-xs space-y-1.5">
                      <p className="text-brand-deep font-semibold">
                        Templat Papan Pemuka: Modul {dashboardView} (Sampel)
                      </p>
                      <p>Skema Supabase: jadual berindeks + polisi RLS peranan Guru / Pentadbir</p>
                      <p className="text-ink-muted">
                        Fungsi sedia: Tapis mengikut tingkatan, rekod intervensi &amp; eksport laporan PDF
                      </p>
                    </div>
                  </div>
                )}

                {activeApp.slug === 'ai-quiz-game-builder' && (
                  <div className="space-y-3 text-sm text-ink-secondary">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-ink-muted mr-1">Format Interaktif:</span>
                      {(['Kuiz Kilat Kelas', 'Padanan Kad', 'Cabaran Pasukan'] as const).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setQuizFormat(fmt)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            quizFormat === fmt
                              ? 'bg-brand text-on-brand'
                              : 'border border-hairline text-ink-secondary'
                          }`}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                    <div className="rounded-xl border border-hairline ai-surface-gradient p-4 text-xs space-y-1.5">
                      <p className="text-brand-deep font-semibold">
                        Pakej Aktiviti Dijana: {quizFormat} (10 Soalan DSKP)
                      </p>
                      <p>Struktur: 6 soalan objektif pantas + 4 cabaran aplikasi konsep</p>
                      <p className="text-ink-muted">Sedia dipaparkan pada skrin kelas atau pautan murid</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 ai-card-elevated rounded-3xl p-7 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-brand-accent">{activeApp.category} · Spesifikasi Sampel</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-deep">
              {activeApp.name}
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">{activeApp.description}</p>
          </div>

          <div className="pt-4 border-t border-soft">
            <div className="flex items-baseline gap-2">
              <span className="font-mono-num text-3xl font-bold text-brand-deep">
                RM {billingCycle === 'monthly' ? activeApp.monthlyPriceMyr : activeApp.annualPriceMyr}
              </span>
              <span className="text-xs text-ink-muted">
                / {billingCycle === 'monthly' ? 'bulan' : 'tahun'}
              </span>
            </div>
            <p className="text-xs text-ink-muted mt-1">{activeApp.trialNote}</p>
          </div>

          <ul className="space-y-2.5 border-t border-soft pt-4">
            {activeApp.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5 text-sm text-ink-secondary">
                <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          <div className="rounded-xl border border-hairline bg-canvas p-4 flex items-start gap-3">
            <Shield className="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
            <p className="text-xs text-ink-secondary leading-relaxed">{activeApp.accessArchitecture}</p>
          </div>

          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={() => handleRequestTrial(activeApp.name)}
              className="w-full py-3.5 px-5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-sm font-semibold transition-colors"
            >
              {activeApp.hasFreeTrial ? 'Mohon Akses Percubaan Percuma' : 'Mohon Langganan Institusi'}
            </button>
            <button
              type="button"
              onClick={() => setDemoPreviewApp(demoPreviewApp === activeApp.id ? null : activeApp.id)}
              className="w-full py-3 px-5 rounded-xl border border-hairline hover:border-brand-accent text-sm font-medium text-brand-deep inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Play className="w-4 h-4 text-brand-accent" />
              <span>{demoPreviewApp === activeApp.id ? 'Tutup Demo Interaktif' : 'Buka Pratonton Demo Interaktif'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('membership')}
              className="w-full text-center text-xs text-ink-muted hover:text-brand-accent pt-1"
            >
              Atau gabungkan melalui Keahlian Sumber Premium &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Rajah Aliran Seni Bina Teknologi & Keselamatan Pelayan */}
      <section className="card-elevated rounded-2xl p-6 sm:p-8 space-y-6 bg-tech-grid">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-brand-accent">Seni Bina Teknologi Digital</p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-brand-deep">
            Aliran Pemprosesan Aplikasi AI yang Selamat &amp; Berskala
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              step: '01',
              icon: Workflow,
              title: 'Input Pendidik & Kelas',
              desc: 'Borang berstruktur untuk topik DSKP, helaian OMR, atau data pentaksiran.',
            },
            {
              step: '02',
              icon: Database,
              title: 'Kawalan Supabase RLS',
              desc: 'Semakan kelayakan langganan dan pengasingan data pengguna secara selamat.',
            },
            {
              step: '03',
              icon: Bot,
              title: 'Enjin API Pelayan',
              desc: 'Pemprosesan Gemini API dan templat pintar dijalankan sepenuhnya di pelayan.',
            },
            {
              step: '04',
              icon: FileSpreadsheet,
              title: 'Eksport & Pelaporan',
              desc: 'Penjanaan output PDF, CSV, atau analisis item sedia guna di sekolah.',
            },
          ].map((node) => (
            <div key={node.step} className="rounded-xl border border-hairline bg-card/95 p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-lg bg-brand-soft text-brand-deep flex items-center justify-center">
                  <node.icon className="w-4 h-4" />
                </div>
                <span className="font-mono-num text-xs font-semibold text-ink-muted">{node.step}</span>
              </div>
              <h3 className="font-display text-base font-bold text-brand-deep">{node.title}</h3>
              <p className="text-xs text-ink-muted leading-relaxed">{node.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Jadual Perbandingan 5 Aplikasi */}
      <div className="card-elevated rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-hairline">
          <h3 className="font-display text-lg font-bold text-brand-deep">
            Ringkasan Rangkaian Aplikasi
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-hairline bg-canvas text-xs text-ink-muted">
                <th className="py-3.5 px-6 font-semibold">Aplikasi</th>
                <th className="py-3.5 px-6 font-semibold">Bidang Utama</th>
                <th className="py-3.5 px-6 font-semibold text-right">Bulanan</th>
                <th className="py-3.5 px-6 font-semibold text-right">Tahunan</th>
                <th className="py-3.5 px-6 font-semibold text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soft">
              {applications.map((item) => (
                <tr key={item.id} className="hover:bg-canvas">
                  <td className="py-4 px-6 font-semibold text-brand-deep">{item.name}</td>
                  <td className="py-4 px-6 text-ink-secondary">{item.category}</td>
                  <td className="py-4 px-6 text-right font-mono-num font-semibold text-brand-deep">
                    RM {item.monthlyPriceMyr}
                  </td>
                  <td className="py-4 px-6 text-right font-mono-num text-ink-secondary">
                    RM {item.annualPriceMyr}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAppId(item.id);
                        setDemoPreviewApp(item.id);
                      }}
                      className="text-xs font-semibold text-brand-accent hover:underline whitespace-nowrap"
                    >
                      Semak
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
