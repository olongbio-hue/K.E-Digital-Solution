import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, QrCode, ShieldCheck, AlertCircle, Send } from 'lucide-react';
import { useHub } from '../context/HubContext.tsx';
import { VisualFallback } from './VisualFallback.tsx';
import { DemoOrder } from '../types/platform.ts';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartSubtotal,
    upsertOrderRecord,
    siteSettings,
    navigate,
  } = useHub();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [activeQrOrder, setActiveQrOrder] = useState<DemoOrder | null>(null);
  const [qrDbNotice, setQrDbNotice] = useState<string | null>(null);
  const [paymentReference, setPaymentReference] = useState('');
  const [confirmingQr, setConfirmingQr] = useState(false);
  const [finalReceipt, setFinalReceipt] = useState<{
    orderNumber: string;
    totalMyr: number;
    paymentReference: string;
    telegramMessage: string;
    persistedTo?: string;
  } | null>(null);

  if (!isCartOpen) return null;

  const handlePrepareQrOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setQrDbNotice(null);
    setFinalReceipt(null);

    if (cart.length === 0) {
      setErrorMsg('Troli anda masih kosong.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/checkout/prepare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((c) => ({ productId: c.product.id, quantity: c.quantity })),
          couponCode: couponCode.trim() || undefined,
          customerName,
          customerEmail,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || 'Tidak dapat menjana pesanan pembayaran QR.');
      } else {
        upsertOrderRecord(data.order);
        setActiveQrOrder(data.order);
        if (data.dbNotice) {
          setQrDbNotice(data.dbNotice);
        }
      }
    } catch {
      setErrorMsg('Ralat rangkaian semasa menyediakan pembayaran QR.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitQrReference = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQrOrder) return;
    setErrorMsg(null);
    setConfirmingQr(true);

    try {
      const response = await fetch('/api/checkout/qr-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber: activeQrOrder.orderNumber,
          paymentReference,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || 'Tidak dapat menghantar nombor rujukan transaksi.');
      } else {
        upsertOrderRecord(data.order);
        setFinalReceipt({
          orderNumber: data.order.orderNumber,
          totalMyr: data.order.totalMyr,
          paymentReference: data.order.paymentReference,
          telegramMessage: data.telegram?.message || 'Menunggu pengesahan pentadbir.',
          persistedTo: data.persistedTo,
        });
        setActiveQrOrder(null);
        setQrDbNotice(null);
        setPaymentReference('');
        clearCart();
      }
    } catch {
      setErrorMsg('Ralat rangkaian semasa menghantar rujukan bayaran QR.');
    } finally {
      setConfirmingQr(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-brand-deep/30 backdrop-blur-xs">
      <div
        className="w-full max-w-md bg-card border-l border-hairline h-full flex flex-col text-ink shadow-2xl"
        role="dialog"
        aria-label="Troli Belian dan Pembayaran DuitNow QR"
      >
        <div className="px-6 py-5 border-b border-hairline flex items-center justify-between bg-canvas">
          <div>
            <h2 className="font-display text-lg font-bold text-brand-deep">Troli · Bayaran DuitNow QR</h2>
            <p className="text-xs text-ink-muted">Imbas QR &amp; maklumkan Pentadbir melalui Telegram Bot</p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Tutup troli belian"
            className="w-10 h-10 rounded-full border border-hairline bg-card flex items-center justify-center text-ink-secondary hover:text-brand-deep"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Langkah 3: Resit Pengesahan */}
          {finalReceipt && (
            <div className="rounded-2xl border border-brand-accent/30 bg-brand-soft p-5 space-y-3">
              <div className="flex items-center gap-2 text-brand-deep">
                <ShieldCheck className="w-5 h-5 text-brand-accent" />
                <h3 className="font-display font-bold text-base text-brand-deep">
                  Menunggu Pengesahan: {finalReceipt.orderNumber}
                </h3>
              </div>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Rujukan pindahan <span className="font-mono-num font-semibold text-brand-deep">{finalReceipt.paymentReference}</span> berjumlah{' '}
                <span className="font-mono-num font-bold text-brand-deep">RM {finalReceipt.totalMyr.toFixed(2)}</span> telah direkodkan.
              </p>
              <p className="text-xs text-ink-secondary">{finalReceipt.telegramMessage}</p>
              <p className="text-[11px] font-medium text-brand-accent">
                {finalReceipt.persistedTo === 'supabase'
                  ? 'Rekod pesanan disimpan ke pangkalan data Supabase.'
                  : 'Rekod disimpan dalam sesi pratonton (jalankan 002_guest_qr_orders.sql di Supabase untuk simpanan tanpa log masuk).'}
              </p>
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setFinalReceipt(null);
                    setIsCartOpen(false);
                    navigate('customer-dashboard');
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-brand text-on-brand text-sm font-semibold hover:bg-brand-hover transition-colors"
                >
                  Semak di Portal Pelanggan
                </button>
              </div>
            </div>
          )}

          {/* Langkah 2: Paparan Kod QR DuitNow */}
          {activeQrOrder && !finalReceipt && (
            <form onSubmit={handleSubmitQrReference} className="space-y-5">
              <div className="rounded-2xl border border-hairline bg-canvas p-5 space-y-4 text-center">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-brand-accent">{siteSettings.qrBankLabel}</p>
                  <p className="text-sm font-bold text-brand-deep">{siteSettings.qrAccountName}</p>
                  <p className="font-mono-num text-xs text-ink-muted">
                    No. Pesanan: {activeQrOrder.orderNumber}
                  </p>
                </div>

                {siteSettings.qrImageUrl ? (
                  <div className="mx-auto w-48 h-48 rounded-2xl overflow-hidden bg-card p-2 border border-hairline shadow-xs">
                    <img
                      src={siteSettings.qrImageUrl}
                      alt="Kod QR DuitNow"
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="mx-auto w-48 h-48 rounded-2xl bg-card text-brand-deep flex flex-col items-center justify-center p-4 space-y-2 border-2 border-brand-accent/40">
                    <QrCode className="w-24 h-24 text-brand-deep" strokeWidth={1.5} />
                    <span className="text-[11px] font-semibold tracking-tight text-center text-ink-secondary">
                      Muat naik URL QR DuitNow di Tetapan Pentadbir
                    </span>
                  </div>
                )}

                <div className="pt-3 border-t border-hairline flex items-center justify-between text-sm">
                  <span className="text-ink-secondary">Jumlah Tepat untuk Dibayar</span>
                  <span className="font-mono-num text-lg font-bold text-brand-deep">
                    RM {activeQrOrder.totalMyr.toFixed(2)}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
                  No. Rujukan Bank / DuitNow (Selepas Mengimbas)
                </label>
                <input
                  type="text"
                  required
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="cth. DN202612049981"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm font-mono-num text-brand-deep placeholder-ink-muted focus:outline-none focus:border-brand-accent"
                />
              </div>

              {qrDbNotice && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>{qrDbNotice}</span>
                </div>
              )}

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setActiveQrOrder(null)}
                  className="px-4 py-2.5 rounded-xl border border-hairline text-xs font-semibold text-ink-secondary hover:text-brand-deep"
                >
                  Kembali
                </button>
                <button
                  type="submit"
                  disabled={confirmingQr}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-60 text-on-brand text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>{confirmingQr ? 'Menghantar ke Telegram...' : 'Hantar Rujukan QR'}</span>
                </button>
              </div>
            </form>
          )}

          {/* Langkah 1: Senarai Item Troli & Maklumat Pelanggan */}
          {!activeQrOrder && cart.length === 0 && !finalReceipt && (
            <div className="py-12 text-center space-y-4">
              <p className="text-sm text-ink-muted">Troli digital anda masih kosong.</p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('shop');
                }}
                className="px-5 py-2.5 rounded-xl bg-brand text-on-brand text-sm font-semibold hover:bg-brand-hover"
              >
                Terokai Kedai Digital
              </button>
            </div>
          )}

          {!activeQrOrder && cart.length > 0 && (
            <>
              <div className="space-y-4">
                {cart.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex gap-3.5 pb-4 border-b border-hairline"
                  >
                    <div className="w-20 h-16 rounded-xl overflow-hidden shrink-0 border border-hairline bg-soft">
                      <VisualFallback
                        src={product.previewImageUrl}
                        alt={product.title}
                        title={product.title}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-ink-muted">{product.categoryName}</p>
                      <h4 className="text-sm font-semibold text-brand-deep truncate">{product.title}</h4>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-hairline bg-canvas">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, quantity - 1)}
                            aria-label="Kurangkan kuantiti"
                            className="p-1.5 text-ink-secondary hover:text-brand-deep"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-mono-num font-semibold">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, quantity + 1)}
                            aria-label="Tambah kuantiti"
                            className="p-1.5 text-ink-secondary hover:text-brand-deep"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-mono-num font-bold text-brand-deep">
                            RM {(product.priceMyr * quantity).toFixed(2)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id)}
                            aria-label={`Buang ${product.title}`}
                            className="text-ink-muted hover:text-rose-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handlePrepareQrOrder} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
                    Nama Penuh
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="cth. Siti Aminah binti Ismail"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-brand-deep placeholder-ink-muted focus:outline-none focus:border-brand-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
                    Alamat E-mel (Untuk Penghantaran Fail Digital)
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="nama@sekolah.edu.my"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-brand-deep placeholder-ink-muted focus:outline-none focus:border-brand-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
                    Kod Promo (Sampel: CIKGUFED10 atau SEKOLAH2027)
                  </label>
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Kod kupon (pilihan)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm font-mono-num uppercase text-brand-deep placeholder-ink-muted focus:outline-none focus:border-brand-accent"
                  />
                </div>

                {errorMsg && (
                  <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-hairline space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink-secondary">Jumlah Kecil</span>
                    <span className="font-mono-num font-bold text-brand-deep">
                      RM {cartSubtotal.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted">
                    Langkah 1 menjana jumlah pesanan MYR. Langkah 2 memaparkan kod QR DuitNow dan menghantar rujukan pindahan ke Telegram.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-4 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-60 text-on-brand text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>{submitting ? 'Menjana Pesanan QR...' : 'Teruskan ke Bayaran QR'}</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
