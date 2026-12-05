import React from 'react';
import { MessageCircle, Mail, ArrowUpRight } from 'lucide-react';
import { useHub } from '../context/HubContext.tsx';
import { ThemeSwitcher } from './ThemeSwitcher.tsx';

export const Footer: React.FC = () => {
  const { navigate, siteSettings } = useHub();
  const whatsappUrl = `https://wa.me/${siteSettings.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    'Salam Cikgu Fed, saya ingin bertanya mengenai penyelesaian AI & produk digital K.E Digital Solutions.'
  )}`;

  return (
    <footer className="border-t border-hairline bg-card text-ink-secondary mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-brand-deep">
              {siteSettings.businessName}
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              {siteSettings.tagline}. Diasaskan oleh {siteSettings.founderName} di Malaysia untuk
              para pendidik, institusi, pencipta digital, dan usahawan PKS moden.
            </p>
            <p className="text-xs text-ink-muted">{siteSettings.locationLabel}</p>
          </div>

          <div>
            <h3 className="text-sm font-sans-ui font-semibold text-brand-deep mb-4">Produk &amp; Platform</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => navigate('shop')} className="hover:text-brand-accent transition-colors">
                  Kedai Digital
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('apps')} className="hover:text-brand-accent transition-colors">
                  Aplikasi &amp; Alatan AI
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('academy')} className="hover:text-brand-accent transition-colors">
                  Akademi AI
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('membership')} className="hover:text-brand-accent transition-colors">
                  Pelan Keahlian
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-sans-ui font-semibold text-brand-deep mb-4">Perkhidmatan &amp; Portal</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => navigate('corporate')} className="hover:text-brand-accent transition-colors">
                  Penyelesaian Korporat
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('studio')} className="hover:text-brand-accent transition-colors">
                  Studio Kreatif AI
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('about')} className="hover:text-brand-accent transition-colors">
                  Tentang Cikgu Fed
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('customer-dashboard')} className="hover:text-brand-accent transition-colors">
                  Papan Pemuka Pelanggan
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('admin-dashboard')} className="hover:text-brand-accent transition-colors">
                  Konsol Pentadbir
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-sans-ui font-semibold text-brand-deep mb-4">Saluran Terus</h3>
            <div className="space-y-2.5 text-sm">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-medium text-brand-accent hover:underline"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Business</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <div>
                <a
                  href={`mailto:${siteSettings.contactEmail}`}
                  className="inline-flex items-center gap-2 text-ink-secondary hover:text-brand-deep"
                >
                  <Mail className="w-4 h-4" />
                  <span>{siteSettings.contactEmail}</span>
                </a>
              </div>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-brand-deep pt-1"
              >
                Buka Borang Pertanyaan &rarr;
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-hairline flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-ink-muted">
          <div className="space-y-1">
            <p>&copy; 2027 {siteSettings.businessName}. Hak cipta terpelihara.</p>
            <p>Platform bersedia untuk Supabase PostgreSQL, RLS, DuitNow QR &amp; notifikasi Telegram Bot.</p>
          </div>
          <ThemeSwitcher compact />
        </div>
      </div>
    </footer>
  );
};
