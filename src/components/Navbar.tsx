import React, { useState } from 'react';
import { ChevronDown, Menu, ShoppingBag, X } from 'lucide-react';
import { useHub } from '../context/HubContext.tsx';
import { PageId } from '../types/platform.ts';

export const Navbar: React.FC = () => {
  const { activePage, navigate, cartCount, setIsCartOpen } = useHub();
  const [openMenu, setOpenMenu] = useState<'services' | 'portal' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: PageId) => {
    setOpenMenu(null);
    setMobileOpen(false);
    navigate(page);
  };

  const isServicesActive = ['corporate', 'studio', 'membership', 'about', 'contact'].includes(activePage);
  const isPortalActive = ['customer-dashboard', 'admin-dashboard'].includes(activePage);

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zon 1: Tanda jenama satu baris */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-brand-deep hover:text-brand-accent transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-sm"
        >
          K.E Digital Solutions
        </button>

        {/* Zon 2: 5 pautan navigasi satu baris */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-ink-secondary" aria-label="Navigasi Utama">
          <button
            type="button"
            onClick={() => handleNav('shop')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              activePage === 'shop' || activePage === 'product-detail'
                ? 'border-brand text-brand-deep font-semibold'
                : 'border-transparent hover:text-brand-deep'
            }`}
          >
            Kedai Digital
          </button>
          <button
            type="button"
            onClick={() => handleNav('apps')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              activePage === 'apps'
                ? 'border-brand text-brand-deep font-semibold'
                : 'border-transparent hover:text-brand-deep'
            }`}
          >
            Aplikasi AI
          </button>
          <button
            type="button"
            onClick={() => handleNav('academy')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              activePage === 'academy'
                ? 'border-brand text-brand-deep font-semibold'
                : 'border-transparent hover:text-brand-deep'
            }`}
          >
            Akademi AI
          </button>

          {/* Menu Penyelesaian */}
          <div
            className="relative"
            onMouseLeave={() => setOpenMenu((prev) => (prev === 'services' ? null : prev))}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'services' ? null : 'services')}
              className={`flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isServicesActive
                  ? 'border-brand text-brand-deep font-semibold'
                  : 'border-transparent hover:text-brand-deep'
              }`}
            >
              <span>Penyelesaian</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-80" />
            </button>
            {openMenu === 'services' && (
              <div className="absolute left-0 top-full pt-2 w-60 z-50">
                <div className="rounded-xl border border-hairline bg-card shadow-xl py-2">
                  {[
                    { id: 'corporate' as PageId, label: 'Penyelesaian Korporat' },
                    { id: 'studio' as PageId, label: 'Studio Kreatif AI' },
                    { id: 'membership' as PageId, label: 'Pelan Keahlian' },
                    { id: 'about' as PageId, label: 'Tentang Cikgu Fed' },
                    { id: 'contact' as PageId, label: 'Hubungi & WhatsApp' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                        activePage === item.id
                          ? 'text-brand-deep bg-brand-soft font-semibold'
                          : 'text-ink-secondary hover:text-brand-deep hover:bg-canvas'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Menu Portal */}
          <div
            className="relative"
            onMouseLeave={() => setOpenMenu((prev) => (prev === 'portal' ? null : prev))}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'portal' ? null : 'portal')}
              className={`flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isPortalActive
                  ? 'border-brand text-brand-deep font-semibold'
                  : 'border-transparent hover:text-brand-deep'
              }`}
            >
              <span>Portal</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-80" />
            </button>
            {openMenu === 'portal' && (
              <div className="absolute left-0 top-full pt-2 w-56 z-50">
                <div className="rounded-xl border border-hairline bg-card shadow-xl py-2">
                  <button
                    type="button"
                    onClick={() => handleNav('customer-dashboard')}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                      activePage === 'customer-dashboard'
                        ? 'text-brand-deep bg-brand-soft font-semibold'
                        : 'text-ink-secondary hover:text-brand-deep hover:bg-canvas'
                    }`}
                  >
                    Papan Pemuka Pelanggan
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('admin-dashboard')}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                      activePage === 'admin-dashboard'
                        ? 'text-brand-deep bg-brand-soft font-semibold'
                        : 'text-ink-secondary hover:text-brand-deep hover:bg-canvas'
                    }`}
                  >
                    Konsol Pentadbir
                  </button>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Zon 3: 1 butang tindakan utama */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-on-brand text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="font-mono-num">Troli ({cartCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-hairline text-ink-secondary hover:text-brand-deep hover:bg-card"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menu Mudah Alih */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-hairline bg-card px-4 py-4 space-y-1 max-h-[75vh] overflow-y-auto shadow-lg">
          {[
            { id: 'home' as PageId, label: 'Laman Utama' },
            { id: 'shop' as PageId, label: 'Kedai Digital' },
            { id: 'apps' as PageId, label: 'Aplikasi & Alatan AI' },
            { id: 'academy' as PageId, label: 'Akademi AI' },
            { id: 'corporate' as PageId, label: 'Penyelesaian Korporat' },
            { id: 'studio' as PageId, label: 'Studio Kreatif AI' },
            { id: 'membership' as PageId, label: 'Keahlian' },
            { id: 'about' as PageId, label: 'Tentang Cikgu Fed' },
            { id: 'contact' as PageId, label: 'Hubungi Kami' },
            { id: 'customer-dashboard' as PageId, label: 'Papan Pemuka Pelanggan' },
            { id: 'admin-dashboard' as PageId, label: 'Konsol Pentadbir' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activePage === item.id
                  ? 'bg-brand-soft text-brand-deep font-semibold'
                  : 'text-ink-secondary hover:bg-canvas hover:text-brand-deep'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
