import React from 'react';
import { ArrowLeft, CheckCircle2, FileText, Lock, ShoppingBag } from 'lucide-react';
import { useHub } from '../context/HubContext.tsx';
import { VisualFallback } from '../components/VisualFallback.tsx';

export const ProductDetailPage: React.FC = () => {
  const { products, selectedProductId, navigate, addToCart, setIsCartOpen } = useHub();
  const product = products.find((p) => p.id === selectedProductId) || products[0];

  if (!product) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <button
        type="button"
        onClick={() => navigate('shop')}
        className="inline-flex items-center gap-2 text-sm font-medium text-ink-secondary hover:text-brand-accent transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Kedai Digital</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Kiri: Pratonton Produk */}
        <div className="lg:col-span-7 space-y-6">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden border border-hairline bg-card shadow-sm">
            <VisualFallback
              src={product.previewImageUrl}
              alt={product.title}
              title={product.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="card-elevated rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-brand-deep">
              Kandungan yang Disertakan
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">{product.description}</p>
            <ul className="space-y-2.5 pt-2">
              {product.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-ink-secondary">
                  <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Seni Bina Fail Digital */}
          <div className="card-elevated rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-brand-deep">
                Fail Muat Turun Digital
              </h2>
              <span className="text-xs font-medium text-ink-muted">Dilindungi Supabase RLS</span>
            </div>
            <div className="divide-y divide-soft">
              {product.files.map((file) => (
                <div key={file.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-4 h-4 text-brand-accent shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-brand-deep truncate">{file.fileName}</p>
                      <p className="text-xs text-ink-muted">
                        {file.fileFormat} · {file.sizeLabel} · {file.versionLabel}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted shrink-0">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Dibuka selepas pengesahan</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Kanan: Modul Pembelian Melekit */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 card-elevated rounded-3xl p-7 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-brand-accent">
              {product.categoryName}
              {product.isBestseller ? ' · Terlaris' : ''}
              {' · Produk Demo'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-deep headline-balance">
              {product.title}
            </h1>
            <p className="text-sm text-ink-secondary">{product.shortDescription}</p>
          </div>

          <div className="pt-4 border-t border-soft flex items-baseline gap-3">
            <span className="font-mono-num text-3xl font-bold text-brand-deep">
              RM {product.priceMyr.toFixed(2)}
            </span>
            {product.compareAtPriceMyr && (
              <span className="font-mono-num text-sm text-ink-muted line-through">
                RM {product.compareAtPriceMyr.toFixed(2)}
              </span>
            )}
          </div>

          <div className="space-y-3 text-xs text-ink-secondary border-t border-b border-soft py-4">
            <div className="flex justify-between">
              <span className="text-ink-muted">Format Penghantaran</span>
              <span className="font-semibold text-brand-deep">{product.deliveryFormat}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Skop Lesen</span>
              <span className="font-semibold text-brand-deep">{product.licenseType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Tag</span>
              <span className="font-semibold text-brand-deep">{product.tags.join(', ')}</span>
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                addToCart(product);
                setIsCartOpen(true);
              }}
              className="w-full py-3.5 px-5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Tambah ke Troli &amp; Bayar QR</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('customer-dashboard')}
              className="w-full py-3 px-5 rounded-xl border border-hairline hover:border-brand-accent text-sm font-medium text-ink-secondary hover:text-brand-deep transition-colors"
            >
              Pratonton Portal Muat Turun Pelanggan
            </button>
          </div>

          <p className="text-xs text-ink-muted leading-relaxed">
            Nota aliran bayaran: Pelanggan membuat bayaran melalui DuitNow QR dan menghantar nombor rujukan pindahan untuk memaklumkan Pentadbir melalui Telegram Bot.
          </p>
        </div>
      </div>
    </div>
  );
};
