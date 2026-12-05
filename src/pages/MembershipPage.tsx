import React, { useState } from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import { useHub } from '../context/HubContext.tsx';

export const MembershipPage: React.FC = () => {
  const { memberships, showToast, navigate } = useHub();
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-hairline pb-8">
        <div className="space-y-3">
          <p className="text-xs font-semibold text-brand-accent">Seni Bina Keahlian</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-brand-deep headline-balance">
            Pelan Keahlian Berulang untuk Pelajar, Pencipta &amp; Sekolah
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary max-w-2xl">
            Disediakan untuk hak akses langganan Supabase, muat turun digital terlindung, serta
            pengesahan bayaran berulang DuitNow QR dan pengurusan Telegram.
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-full bg-card border border-hairline self-start shadow-xs">
          <button
            type="button"
            onClick={() => setBilling('monthly')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
              billing === 'monthly'
                ? 'bg-brand text-on-brand'
                : 'text-ink-secondary hover:text-brand-deep'
            }`}
          >
            Bil Bulanan
          </button>
          <button
            type="button"
            onClick={() => setBilling('annual')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
              billing === 'annual'
                ? 'bg-brand text-on-brand'
                : 'text-ink-secondary hover:text-brand-deep'
            }`}
          >
            Bil Tahunan (Jimat 17%)
          </button>
        </div>
      </div>

      {/* Kad Peringkat Keahlian */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {memberships.map((tier, idx) => (
          <div
            key={tier.id}
            className={`rounded-2xl border p-7 flex flex-col justify-between space-y-6 ${
              idx === 1
                ? 'border-brand-accent bg-brand-soft/65 shadow-md'
                : 'border-hairline bg-card'
            }`}
          >
            <div className="space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-brand-accent">{tier.targetAudience}</p>
                <h2 className="font-display text-2xl font-bold text-brand-deep">{tier.name}</h2>
              </div>
              <p className="text-sm text-ink-secondary leading-relaxed">{tier.description}</p>

              <div className="pt-2 flex items-baseline gap-2">
                <span className="font-mono-num text-3xl font-bold text-brand-deep">
                  RM {billing === 'monthly' ? tier.monthlyPriceMyr : tier.annualPriceMyr}
                </span>
                <span className="text-xs text-ink-muted">
                  / {billing === 'monthly' ? 'bulan' : 'tahun'}
                </span>
              </div>
              <p className="text-xs font-medium text-ink-secondary border-t border-b border-hairline py-2.5">
                Kuota: {tier.resourceQuotaLabel}
              </p>

              <ul className="space-y-2.5 text-sm text-ink-secondary">
                {tier.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() =>
                showToast(
                  `${tier.name} dipilih (Pratonton). Pengaktifan langganan penuh berjalan selepas penyambungan Supabase & pengesahan bayaran QR.`
                )
              }
              className={`w-full py-3 px-4 rounded-xl text-sm font-semibold transition-colors ${
                idx === 1
                  ? 'bg-brand hover:bg-brand-hover text-on-brand'
                  : 'border border-hairline bg-card text-brand-deep hover:border-brand-accent'
              }`}
            >
              Pilih Pelan Keahlian
            </button>
          </div>
        ))}
      </div>

      {/* Nota Seni Bina Sumber Terlindung */}
      <div className="card-elevated rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand-deep flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-brand-deep">
              Pustaka Ahli Terlindung &amp; Seni Bina RLS
            </h3>
            <p className="text-xs text-ink-muted">
              Jadual PostgreSQL <code className="text-brand-accent font-medium">memberships</code> dan{' '}
              <code className="text-brand-accent font-medium">subscriptions</code> mengesahkan status ahli aktif
              sebelum menjana pautan muat turun bertandatangan.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('customer-dashboard')}
          className="px-4 py-2.5 rounded-xl border border-hairline bg-card text-xs font-semibold text-brand-deep hover:border-brand-accent whitespace-nowrap self-start sm:self-auto transition-colors"
        >
          Semak Portal Pelanggan
        </button>
      </div>
    </div>
  );
};
