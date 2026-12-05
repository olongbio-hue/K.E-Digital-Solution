import React, { useState } from 'react';
import { Mail, MapPin, MessageCircle, ArrowUpRight } from 'lucide-react';
import { useHub } from '../context/HubContext.tsx';

export const ContactPage: React.FC = () => {
  const { siteSettings, addInquiryRecord, showToast } = useHub();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('Pertanyaan Perniagaan Am');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const whatsappUrl = `https://wa.me/${siteSettings.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    'Salam Cikgu Fed, saya ingin menghubungi K.E Digital Solutions.'
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSent(false);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inquiryType: 'general',
          fullName,
          email,
          phone,
          servicePackage: topic,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Sila semak maklumat yang dimasukkan.');
      } else {
        addInquiryRecord(data.inquiry);
        setSent(true);
        setFullName('');
        setEmail('');
        setPhone('');
        setMessage('');
        showToast('Mesej telah dihantar kepada K.E Digital Solutions.');
      }
    } catch {
      showToast('Gagal menghantar mesej.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="space-y-3 border-b border-hairline pb-8">
        <p className="text-xs font-semibold text-brand-accent">Hubungi &amp; Sokongan</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-brand-deep">
          Hubungi K.E Digital Solutions
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary max-w-2xl">
          Hubungi Cikgu Fed dan pasukan K.E Digital Solutions secara terus melalui WhatsApp
          Business, e-mel, atau borang pertanyaan di bawah (notifikasi dihantar ke Telegram).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="card-elevated rounded-2xl p-6 space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-brand-soft text-brand-deep flex items-center justify-center shrink-0">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-brand-deep">WhatsApp Business</h2>
                <p className="text-xs text-ink-muted">Maklum balas terpantas untuk tempahan bengkel, lesen pukal sekolah, dan sebut harga korporat.</p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-accent hover:underline pt-1"
                >
                  <span>Berhubung di WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="border-t border-soft pt-5 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-brand-soft text-brand-deep flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-brand-deep">E-mel Rasmi</h2>
                <a
                  href={`mailto:${siteSettings.contactEmail}`}
                  className="text-sm text-ink-secondary hover:text-brand-accent transition-colors"
                >
                  {siteSettings.contactEmail}
                </a>
              </div>
            </div>

            <div className="border-t border-soft pt-5 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-brand-soft text-brand-deep flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-brand-deep">Lokasi Operasi</h2>
                <p className="text-sm text-ink-secondary">{siteSettings.locationLabel}</p>
              </div>
            </div>
          </div>

          <div className="card-elevated rounded-2xl p-6 space-y-3">
            <h2 className="text-sm font-bold text-brand-deep">Saluran Media Sosial Rasmi</h2>
            <p className="text-xs text-ink-muted">
              Tetapkan pautan sosial rasmi anda di Konsol Pentadbir &rarr; Kandungan Laman Web
              sebelum pelancaran penuh.
            </p>
            <div className="flex flex-wrap gap-4 text-sm font-medium text-brand-deep pt-1">
              <span>YouTube · Cikgu Fed</span>
              <span>TikTok · @kedigitalsolutions</span>
              <span>LinkedIn · K.E Digital Solutions</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 card-elevated rounded-2xl p-7 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="font-display text-xl font-bold text-brand-deep">Hantar Mesej Terus</h2>
            {sent && (
              <div className="rounded-xl border border-brand-accent/30 bg-brand-soft p-4 text-xs text-brand-deep">
                Mesej berjaya direkodkan dan dimaklumkan kepada pasukan kami.
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Nama Penuh</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama anda"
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
                  placeholder="anda@contoh.my"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Telefon / WhatsApp</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+6012-3456789"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Subjek</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-brand-accent focus:bg-card"
                >
                  <option value="Pertanyaan Perniagaan Am">Pertanyaan Perniagaan Am</option>
                  <option value="Sokongan Pesanan Kedai Digital">Sokongan Pesanan Kedai Digital</option>
                  <option value="Bengkel Sekolah & Korporat">Bengkel Sekolah &amp; Korporat</option>
                  <option value="Lesen Institusi Aplikasi AI">Lesen Institusi Aplikasi AI</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">Mesej</label>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Bagaimana K.E Digital Solutions boleh membantu anda?"
                className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-60 text-on-brand text-sm font-semibold transition-colors"
            >
              {submitting ? 'Menghantar...' : 'Hantar Mesej'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
