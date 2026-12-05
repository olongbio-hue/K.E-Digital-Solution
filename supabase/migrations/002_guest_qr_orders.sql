-- K.E Digital Solutions — Migrasi Tambahan 002
-- Membenarkan pesanan DuitNow QR tetamu (sebelum log masuk akaun) dan kemas kini status pengesahan QR

ALTER TABLE public.orders
  ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_status_check;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_status_check CHECK (
    status IN ('pending_payment', 'awaiting_qr_payment', 'pending_verification', 'paid', 'rejected', 'failed', 'cancelled', 'refunded')
  );
