import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useHub } from '../context/HubContext.tsx';
import { VisualFallback } from '../components/VisualFallback.tsx';

export const DigitalShopPage: React.FC = () => {
  const { categories, products, navigate, addToCart, shopFilter, setShopFilter } = useHub();
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const filteredProducts = useMemo(() => {
    const q = shopFilter.query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.isActive) return false;
      if (shopFilter.category !== 'all' && p.categorySlug !== shopFilter.category) return false;
      if (shopFilter.priceRange === 'under-60' && p.priceMyr >= 60) return false;
      if (shopFilter.priceRange === '60-120' && (p.priceMyr < 60 || p.priceMyr > 120)) return false;
      if (shopFilter.priceRange === 'over-120' && p.priceMyr <= 120) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.categoryName.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.priceMyr - b.priceMyr);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.priceMyr - a.priceMyr);
    return [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }, [products, shopFilter, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-3 border-b border-hairline pb-8">
        <p className="text-xs font-semibold text-brand-accent">Kedai Digital · Katalog Komersial Sampel</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-brand-deep headline-balance">
          Produk Digital, Kit Pengajaran &amp; Alatan Perniagaan
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary max-w-2xl">
          Seni bina muat turun digital segera untuk pendidik, pencipta digital, dan PKS Malaysia.
          Produk sampel di bawah menyokong penapisan katalog, halaman butiran produk, dan bayaran DuitNow QR.
        </p>
      </div>

      {/* Bar Carian + Julat Harga + Susunan */}
      <div className="card-elevated rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={shopFilter.query}
            onChange={(e) => setShopFilter((prev) => ({ ...prev, query: e.target.value }))}
            placeholder="Cari produk, RPH, Vibe Coding, kit PKS..."
            aria-label="Cari produk digital"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Julat Harga"
            value={shopFilter.priceRange}
            onChange={(e) =>
              setShopFilter((prev) => ({
                ...prev,
                priceRange: e.target.value as 'all' | 'under-60' | '60-120' | 'over-120',
              }))
            }
            className="px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-brand-deep focus:outline-none focus:border-brand-accent"
          >
            <option value="all">Semua Harga</option>
            <option value="under-60">Bawah RM 60</option>
            <option value="60-120">RM 60 – RM 120</option>
            <option value="over-120">Melebihi RM 120</option>
          </select>

          <select
            id="shop-sort"
            aria-label="Susun mengikut"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
            className="px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-brand-deep focus:outline-none focus:border-brand-accent"
          >
            <option value="featured">Pilihan Utama</option>
            <option value="price-asc">Harga: Rendah ke Tinggi</option>
            <option value="price-desc">Harga: Tinggi ke Rendah</option>
          </select>
        </div>
      </div>

      {/* Penapis Kategori */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Kategori Produk">
        <button
          type="button"
          onClick={() => setShopFilter((prev) => ({ ...prev, category: 'all' }))}
          className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
            shopFilter.category === 'all'
              ? 'bg-brand text-on-brand'
              : 'bg-card border border-hairline text-ink-secondary hover:text-brand-deep'
          }`}
        >
          Semua Produk
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setShopFilter((prev) => ({ ...prev, category: cat.slug }))}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
              shopFilter.category === cat.slug
                ? 'bg-brand text-on-brand'
                : 'bg-card border border-hairline text-ink-secondary hover:text-brand-deep'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Grid Produk */}
      {filteredProducts.length === 0 ? (
        <div className="card-elevated rounded-2xl p-12 text-center space-y-3">
          <p className="text-base font-semibold text-brand-deep">Tiada produk digital yang sepadan ditemui</p>
          <p className="text-sm text-ink-muted">Cuba kosongkan carian anda atau pilih Semua Produk.</p>
          <button
            type="button"
            onClick={() => setShopFilter({ query: '', category: 'all', priceRange: 'all' })}
            className="mt-2 px-5 py-2.5 rounded-xl bg-brand text-on-brand text-xs font-semibold"
          >
            Set Semula Penapis
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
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
                    {product.isFeatured ? ' · Pilihan' : ''}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('product-detail', { productId: product.id })}
                    className="text-left"
                  >
                    <h2 className="font-display text-lg font-bold text-brand-deep group-hover:text-brand-accent transition-colors">
                      {product.title}
                    </h2>
                  </button>
                  <p className="text-sm text-ink-secondary line-clamp-2">{product.shortDescription}</p>
                  <p className="text-xs text-ink-muted pt-1">
                    {product.tags.join(' · ')}
                  </p>
                </div>

                <div className="pt-4 border-t border-soft flex items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-num text-base font-bold text-brand-deep">
                      RM {product.priceMyr.toFixed(2)}
                    </span>
                    {product.compareAtPriceMyr && (
                      <span className="font-mono-num text-xs text-ink-muted line-through">
                        RM {product.compareAtPriceMyr.toFixed(2)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('product-detail', { productId: product.id })}
                      className="px-3 py-2 rounded-xl border border-hairline text-xs font-medium text-ink-secondary hover:text-brand-deep hover:bg-canvas"
                    >
                      Butiran
                    </button>
                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      className="px-3.5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      Tambah ke Troli
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
