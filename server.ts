import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import {
  APP_PREVIEW_IMAGE_URL,
  DEMO_APPLICATIONS,
  DEMO_CATEGORIES,
  DEMO_COUPONS,
  DEMO_COURSES,
  DEMO_INQUIRIES,
  DEMO_MEMBERSHIPS,
  DEMO_ORDERS,
  DEMO_PRODUCTS,
  DEMO_SITE_SETTINGS,
  PRODUCT_KIT_IMAGE_URL,
} from './src/data/demoData.ts';
import {
  checkSupabaseSchemaStatus,
  getSupabaseAdmin,
} from './server/lib/supabaseAdmin.ts';
import {
  checkTelegramStatus,
  getIntegrationReadiness,
  sendTelegramNotification,
} from './server/services/integrations.ts';
import {
  AiApplication,
  Course,
  DemoOrder,
  Product,
  ProductCategorySlug,
  ServiceInquiry,
  SiteSettings,
} from './src/types/platform.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const runtimeInquiries: ServiceInquiry[] = [...DEMO_INQUIRIES];
const runtimeOrders: DemoOrder[] = [...DEMO_ORDERS];
let runtimeSiteSettings: SiteSettings = { ...DEMO_SITE_SETTINGS };
const runtimeEnrollments: Array<{
  id: string;
  courseId: string;
  courseTitle: string;
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  createdAt: string;
}> = [];

function mapSupabaseProduct(
  row: Record<string, unknown>,
  categoriesById: Map<string, { slug: string; name: string }>
): Product {
  const cat = categoriesById.get(String(row.category_id || ''));
  const slug = (cat?.slug || 'ai-learning-products') as ProductCategorySlug;
  return {
    id: String(row.id),
    slug: String(row.slug || row.id),
    categorySlug: slug,
    categoryName: cat?.name || 'Produk Pembelajaran AI',
    title: String(row.title || ''),
    shortDescription: String(row.short_description || ''),
    description: String(row.description || ''),
    priceMyr: Number(row.price_myr ?? 0),
    compareAtPriceMyr:
      row.compare_at_price_myr != null ? Number(row.compare_at_price_myr) : undefined,
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    previewImageUrl: String(row.preview_image_url || PRODUCT_KIT_IMAGE_URL),
    isFeatured: Boolean(row.is_featured),
    isBestseller: Boolean(row.is_bestseller),
    isActive: row.is_active !== false,
    deliveryFormat: String(row.delivery_format || 'Muat Turun Digital'),
    licenseType: String(row.license_type || 'Lesen Tunggal'),
    files: [],
    highlights: [],
    isDemoData: true,
  };
}

function mapSupabaseCourse(row: Record<string, unknown>): Course {
  const rawLevel = String(row.level || 'Beginner');
  const level: Course['level'] =
    rawLevel === 'Intermediate' || rawLevel === 'Executive' ? rawLevel : 'Beginner';
  return {
    id: String(row.id),
    slug: String(row.slug || row.id),
    title: String(row.title || ''),
    track: String(row.track || 'Akademi AI'),
    level,
    durationLabel: String(row.duration_label || '2 Jam'),
    formatLabel: String(row.format_label || 'Dalam Talian'),
    shortDescription: String(row.short_description || ''),
    description: String(row.short_description || ''),
    syllabus: Array.isArray(row.syllabus) ? row.syllabus.map(String) : [],
    learningMaterials: ['Buku Kerja PDF', 'Templat Latihan'],
    priceMyr: Number(row.price_myr ?? 0),
    isFeatured: Boolean(row.is_featured),
    isActive: row.is_active !== false,
    isDemoData: true,
  };
}

function mapSupabaseApp(row: Record<string, unknown>): AiApplication {
  return {
    id: String(row.id),
    slug: String(row.slug || row.id),
    name: String(row.name || ''),
    category: String(row.category || 'Aplikasi AI'),
    tagline: String(row.tagline || ''),
    description: String(row.description || ''),
    features: Array.isArray(row.features) ? row.features.map(String) : [],
    previewImageUrl: APP_PREVIEW_IMAGE_URL,
    monthlyPriceMyr: Number(row.monthly_price_myr ?? 0),
    annualPriceMyr: Number(row.annual_price_myr ?? 0),
    hasFreeTrial: row.has_free_trial !== false,
    trialNote: 'Percubaan Demo Sedia',
    accessArchitecture: 'Supabase Auth + Kawalan Akses Pelan',
    isActive: row.is_active !== false,
    isDemoData: true,
  };
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    platform: 'K.E Digital Solutions Hub',
    integrations: getIntegrationReadiness(),
  });
});

app.get('/api/integrations/status', async (_req, res) => {
  const [supabase, telegram] = await Promise.all([
    checkSupabaseSchemaStatus(),
    checkTelegramStatus(),
  ]);
  res.json({
    env: getIntegrationReadiness(),
    supabase,
    telegram,
  });
});

app.post('/api/integrations/test-telegram', async (_req, res) => {
  const nowMyt = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  const result = await sendTelegramNotification(
    [
      `[K.E Digital Solutions] Ujian Sambungan Telegram Bot Berjaya`,
      `Status: Sambungan pelayan ke Telegram Bot aktif dan sedia menerima notifikasi pesanan DuitNow QR, pendaftaran Akademi AI, dan pertanyaan pelanggan.`,
      `Masa: ${nowMyt}`,
    ].join('\n')
  );
  res.status(result.sent ? 200 : 400).json(result);
});

app.get('/api/catalog', async (_req, res) => {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      const [
        { data: catRows },
        { data: productRows },
        { data: courseRows },
        { data: appRows },
        { data: settingsRow },
      ] = await Promise.all([
        supabase.from('product_categories').select('*').eq('is_active', true),
        supabase.from('products').select('*').eq('is_active', true),
        supabase.from('courses').select('*').eq('is_active', true),
        supabase.from('applications').select('*').eq('is_active', true),
        supabase.from('site_settings').select('value').eq('key', 'hub_site_settings').maybeSingle(),
      ]);

      if (settingsRow?.value && typeof settingsRow.value === 'object') {
        runtimeSiteSettings = { ...runtimeSiteSettings, ...(settingsRow.value as Partial<SiteSettings>) };
      }

      if (productRows && productRows.length > 0) {
        const categoriesById = new Map<string, { slug: string; name: string }>();
        (catRows || []).forEach((c) => {
          categoriesById.set(String(c.id), {
            slug: String(c.slug),
            name: String(c.name),
          });
        });

        return res.json({
          source: 'supabase',
          categories: DEMO_CATEGORIES,
          products: productRows.map((row) => mapSupabaseProduct(row, categoriesById)),
          courses:
            courseRows && courseRows.length > 0 ? courseRows.map(mapSupabaseCourse) : DEMO_COURSES,
          applications:
            appRows && appRows.length > 0 ? appRows.map(mapSupabaseApp) : DEMO_APPLICATIONS,
          memberships: DEMO_MEMBERSHIPS,
          settings: runtimeSiteSettings,
        });
      }
    } catch (error) {
      console.error('Supabase catalog query fallback to demo:', error);
    }
  }

  return res.json({
    source: 'demo_preview',
    categories: DEMO_CATEGORIES,
    products: DEMO_PRODUCTS,
    courses: DEMO_COURSES,
    applications: DEMO_APPLICATIONS,
    memberships: DEMO_MEMBERSHIPS,
    settings: runtimeSiteSettings,
  });
});

app.post('/api/inquiries', async (req, res) => {
  const {
    inquiryType = 'general',
    fullName,
    email,
    phone = '',
    organization = '',
    servicePackage = 'Konsultasi Umum',
    budgetRange = 'Untuk Dibincangkan',
    message,
  } = req.body || {};

  if (
    typeof fullName !== 'string' ||
    fullName.trim().length < 2 ||
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof message !== 'string' ||
    message.trim().length < 10
  ) {
    return res.status(400).json({
      error: 'Sila masukkan nama, alamat e-mel yang sah, dan mesej projek (minimum 10 aksara).',
    });
  }

  const allowedTypes = new Set(['corporate', 'creative_studio', 'training', 'general']);
  const safeType = allowedTypes.has(inquiryType) ? inquiryType : 'general';

  const newInquiry: ServiceInquiry = {
    id: `inq-${Date.now()}`,
    inquiryType: safeType,
    fullName: fullName.trim().slice(0, 120),
    email: email.trim().toLowerCase().slice(0, 160),
    phone: String(phone).trim().slice(0, 40),
    organization: String(organization).trim().slice(0, 160),
    servicePackage: String(servicePackage).trim().slice(0, 160),
    budgetRange: String(budgetRange).trim().slice(0, 80),
    message: message.trim().slice(0, 2000),
    status: 'new',
    createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
  };

  let persistedTo = 'preview_session';
  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      const { data: inserted, error } = await supabase
        .from('service_inquiries')
        .insert({
          inquiry_type: newInquiry.inquiryType,
          full_name: newInquiry.fullName,
          email: newInquiry.email,
          phone: newInquiry.phone,
          organization: newInquiry.organization,
          service_package: newInquiry.servicePackage,
          budget_range: newInquiry.budgetRange,
          message: newInquiry.message,
        })
        .select('id, created_at')
        .single();
      if (!error && inserted) {
        persistedTo = 'supabase';
        newInquiry.id = String(inserted.id);
      } else if (error) {
        console.error('Supabase inquiry insert error:', error.code, error.message);
      }
    } catch (error) {
      console.error('Supabase inquiry insert failed, storing in preview session:', error);
    }
  }

  runtimeInquiries.unshift(newInquiry);

  const telegramResult = await sendTelegramNotification(
    [
      `[K.E Digital Solutions] Pertanyaan Baharu (${newInquiry.inquiryType.toUpperCase()})`,
      `Nama: ${newInquiry.fullName}`,
      `E-mel: ${newInquiry.email}`,
      newInquiry.phone ? `Telefon: ${newInquiry.phone}` : null,
      newInquiry.organization ? `Organisasi: ${newInquiry.organization}` : null,
      `Pakej: ${newInquiry.servicePackage}`,
      `Mesej: ${newInquiry.message}`,
      `Simpanan: ${persistedTo === 'supabase' ? 'Supabase DB' : 'Sesi Pratonton'}`,
    ]
      .filter(Boolean)
      .join('\n')
  );

  return res.status(201).json({
    persistedTo,
    inquiry: newInquiry,
    telegram: telegramResult,
  });
});

app.patch('/api/inquiries/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const allowed = new Set(['new', 'reviewed', 'quoted', 'closed']);
  if (typeof status !== 'string' || !allowed.has(status)) {
    return res.status(400).json({ error: 'Status pertanyaan tidak sah.' });
  }

  const localTarget = runtimeInquiries.find((i) => i.id === id);
  if (localTarget) {
    localTarget.status = status as ServiceInquiry['status'];
  }

  let persistedTo = 'preview_session';
  const supabase = getSupabaseAdmin();
  if (supabase && !id.startsWith('inq-')) {
    try {
      const { error } = await supabase
        .from('service_inquiries')
        .update({ status })
        .eq('id', id);
      if (!error) {
        persistedTo = 'supabase';
      }
    } catch (err) {
      console.error('Supabase inquiry status update failed:', err);
    }
  }

  return res.json({ ok: true, id, status, persistedTo });
});

app.post('/api/enrollments/draft', async (req, res) => {
  const { courseId, fullName, email, phone = '', organization = '' } = req.body || {};
  const course = DEMO_COURSES.find((c) => c.id === courseId);

  if (!course) {
    return res.status(404).json({ error: 'Kursus yang dipilih tidak ditemui.' });
  }
  if (
    typeof fullName !== 'string' ||
    fullName.trim().length < 2 ||
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return res.status(400).json({ error: 'Nama penuh dan alamat e-mel yang sah diperlukan untuk pendaftaran.' });
  }

  const record = {
    id: `enr-${Date.now()}`,
    courseId: course.id,
    courseTitle: course.title,
    fullName: fullName.trim().slice(0, 120),
    email: email.trim().toLowerCase().slice(0, 160),
    phone: String(phone).trim().slice(0, 40),
    organization: String(organization).trim().slice(0, 160),
    createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
  };
  runtimeEnrollments.unshift(record);

  let persistedTo = 'preview_session';
  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      const { data: inserted, error } = await supabase
        .from('service_inquiries')
        .insert({
          inquiry_type: 'training',
          full_name: record.fullName,
          email: record.email,
          phone: record.phone,
          organization: record.organization,
          service_package: course.title,
          budget_range: `RM ${course.priceMyr.toFixed(2)}`,
          message: `Pendaftaran kursus Akademi AI: ${course.title} (${course.track})`,
        })
        .select('id')
        .single();
      if (!error && inserted) {
        persistedTo = 'supabase';
      }
    } catch (err) {
      console.error('Supabase training registration insert skipped:', err);
    }
  }

  const telegramResult = await sendTelegramNotification(
    `[K.E Digital Solutions] Pendaftaran Kursus Akademi AI\nKursus: ${record.courseTitle}\nNama: ${record.fullName}\nE-mel: ${record.email}\nTelefon: ${record.phone || '-'}\nSimpanan: ${persistedTo === 'supabase' ? 'Supabase DB' : 'Sesi Pratonton'}`
  );

  return res.status(201).json({
    status: 'registration_draft_recorded',
    persistedTo,
    enrollment: record,
    telegram: telegramResult,
    message:
      'Pendaftaran direkodkan. Pasukan kami telah dimaklumkan untuk pengesahan tempat dan langkah bayaran QR.',
  });
});

app.post('/api/checkout/prepare', async (req, res) => {
  const { items, couponCode, customerName, customerEmail } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Troli anda masih kosong.' });
  }
  if (
    typeof customerName !== 'string' ||
    customerName.trim().length < 2 ||
    typeof customerEmail !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)
  ) {
    return res.status(400).json({ error: 'Sila masukkan nama pelanggan dan alamat e-mel yang sah.' });
  }

  const supabase = getSupabaseAdmin();
  let catalogProducts: Array<{ id: string; title: string; priceMyr: number; isFromDb?: boolean }> =
    DEMO_PRODUCTS.map((p) => ({ id: p.id, title: p.title, priceMyr: p.priceMyr, isFromDb: false }));

  if (supabase) {
    try {
      const { data: dbProds } = await supabase
        .from('products')
        .select('id, title, price_myr')
        .eq('is_active', true);
      if (dbProds && dbProds.length > 0) {
        const dbMapped = dbProds.map((p) => ({
          id: String(p.id),
          title: String(p.title),
          priceMyr: Number(p.price_myr ?? 0),
          isFromDb: true,
        }));
        catalogProducts = [...dbMapped, ...catalogProducts];
      }
    } catch {
      // Fall back to DEMO_PRODUCTS
    }
  }

  let subtotalMyr = 0;
  const lineSummaries: string[] = [];
  const itemRowsToInsert: Array<{
    product_id: string | null;
    item_type: 'product';
    item_title: string;
    unit_price_myr: number;
    quantity: number;
    line_total_myr: number;
  }> = [];

  for (const entry of items) {
    const product = catalogProducts.find((p) => p.id === entry?.productId);
    const qty = Number(entry?.quantity);
    if (!product || !Number.isInteger(qty) || qty < 1 || qty > 50) {
      return res.status(400).json({ error: 'Item produk atau kuantiti dalam troli tidak sah.' });
    }
    const lineTotal = Number((product.priceMyr * qty).toFixed(2));
    subtotalMyr += lineTotal;
    lineSummaries.push(`${product.title} x${qty}`);
    itemRowsToInsert.push({
      product_id: product.isFromDb ? product.id : null,
      item_type: 'product',
      item_title: product.title,
      unit_price_myr: product.priceMyr,
      quantity: qty,
      line_total_myr: lineTotal,
    });
  }

  let discountMyr = 0;
  let appliedCoupon: string | null = null;
  if (typeof couponCode === 'string' && couponCode.trim().length > 0) {
    const normalizedCode = couponCode.trim().toUpperCase();
    const coupon = DEMO_COUPONS.find((c) => c.code === normalizedCode && c.isActive);
    if (!coupon) {
      return res.status(400).json({ error: `Kod kupon "${normalizedCode}" tidak sah atau tidak aktif.` });
    }
    if (subtotalMyr < coupon.minOrderMyr) {
      return res.status(400).json({
        error: `Kupon ${coupon.code} memerlukan jumlah minimum RM ${coupon.minOrderMyr.toFixed(2)}.`,
      });
    }
    discountMyr =
      coupon.discountType === 'percentage'
        ? Number(((subtotalMyr * coupon.discountValue) / 100).toFixed(2))
        : Math.min(coupon.discountValue, subtotalMyr);
    appliedCoupon = coupon.code;
  }

  const totalMyr = Number(Math.max(0, subtotalMyr - discountMyr).toFixed(2));
  const orderNumber = `KE-2027-${Math.floor(1000 + Math.random() * 9000)}`;

  const draftOrder: DemoOrder = {
    id: `ord-${Date.now()}`,
    orderNumber,
    customerName: customerName.trim(),
    customerEmail: customerEmail.trim().toLowerCase(),
    itemsSummary: lineSummaries.join(', '),
    subtotalMyr,
    discountMyr,
    totalMyr,
    gateway: 'duitnow_qr',
    status: 'awaiting_qr_payment',
    createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' MYT',
  };

  let persistedTo: 'supabase' | 'preview_session' = 'preview_session';
  let dbNotice: string | null = null;

  if (supabase) {
    try {
      const { data: insertedOrder, error } = await supabase
        .from('orders')
        .insert({
          order_number: draftOrder.orderNumber,
          user_id: null,
          subtotal_myr: draftOrder.subtotalMyr,
          discount_myr: draftOrder.discountMyr,
          total_myr: draftOrder.totalMyr,
          status: 'pending_payment',
          customer_email: draftOrder.customerEmail,
          customer_name: draftOrder.customerName,
        })
        .select('id')
        .single();

      if (!error && insertedOrder) {
        persistedTo = 'supabase';
        draftOrder.id = String(insertedOrder.id);

        const { error: itemsErr } = await supabase.from('order_items').insert(
          itemRowsToInsert.map((row) => ({
            ...row,
            order_id: insertedOrder.id,
          }))
        );
        if (itemsErr) {
          console.error('Supabase order_items insert error:', itemsErr.code, itemsErr.message);
        }
      } else if (error) {
        console.error('Supabase guest order insert error:', error.code, error.message);
        if (error.code === '23502' || error.message.toLowerCase().includes('user_id')) {
          dbNotice =
            'Jadual orders di Supabase masih memerlukan user_id (NOT NULL). Sila jalankan SQL di /supabase/migrations/002_guest_qr_orders.sql pada Supabase SQL Editor.';
        } else {
          dbNotice = `Pesanan direkodkan dalam sesi kerana ralat DB: ${error.message}`;
        }
      }
    } catch (err) {
      console.error('Supabase guest order insert fallback to memory:', err);
    }
  }

  runtimeOrders.unshift(draftOrder);

  return res.status(201).json({
    order: draftOrder,
    appliedCoupon,
    persistedTo,
    dbNotice,
  });
});

app.post('/api/checkout/qr-confirm', async (req, res) => {
  const { orderNumber, paymentReference } = req.body || {};

  if (
    typeof orderNumber !== 'string' ||
    typeof paymentReference !== 'string' ||
    paymentReference.trim().length < 4
  ) {
    return res.status(400).json({
      error: 'Sila masukkan nombor rujukan pindahan QR yang sah (minimum 4 aksara).',
    });
  }

  const trimmedOrderNum = orderNumber.trim();
  const cleanRef = paymentReference.trim().slice(0, 80);
  let order = runtimeOrders.find((o) => o.orderNumber === trimmedOrderNum);

  const supabase = getSupabaseAdmin();
  if (!order && supabase) {
    try {
      const { data: existingRow } = await supabase
        .from('orders')
        .select('*, order_items(item_title)')
        .eq('order_number', trimmedOrderNum)
        .maybeSingle();

      if (existingRow) {
        const items = Array.isArray(existingRow.order_items) ? existingRow.order_items : [];
        order = {
          id: String(existingRow.id),
          orderNumber: String(existingRow.order_number),
          customerName: String(existingRow.customer_name || ''),
          customerEmail: String(existingRow.customer_email || ''),
          itemsSummary:
            items.map((i: { item_title?: string }) => i.item_title).filter(Boolean).join(', ') ||
            'Pesanan Kedai Digital',
          subtotalMyr: Number(existingRow.subtotal_myr ?? 0),
          discountMyr: Number(existingRow.discount_myr ?? 0),
          totalMyr: Number(existingRow.total_myr ?? 0),
          gateway: 'duitnow_qr',
          status: 'pending_verification',
          createdAt: String(existingRow.created_at || '').replace('T', ' ').slice(0, 16) + ' MYT',
        };
        runtimeOrders.unshift(order);
      }
    } catch (err) {
      console.error('Supabase lookup order failed:', err);
    }
  }

  if (!order) {
    return res.status(404).json({ error: 'Nombor pesanan tidak ditemui.' });
  }

  order.paymentReference = cleanRef;
  order.status = 'pending_verification';

  let persistedTo: 'supabase' | 'preview_session' = 'preview_session';
  if (supabase) {
    try {
      const { data: dbOrder, error: updErr } = await supabase
        .from('orders')
        .update({ status: 'pending_verification', updated_at: new Date().toISOString() })
        .eq('order_number', order.orderNumber)
        .select('id')
        .maybeSingle();

      if (!updErr && dbOrder) {
        persistedTo = 'supabase';
        const { error: txErr } = await supabase.from('payment_transactions').insert({
          order_id: dbOrder.id,
          gateway: 'duitnow_qr',
          transfer_reference: cleanRef,
          amount_myr: order.totalMyr,
          status: 'pending_verification',
        });
        if (txErr) {
          console.error('Supabase payment_transactions insert error:', txErr.code, txErr.message);
        }
      }
    } catch (err) {
      console.error('Supabase QR confirmation update fallback:', err);
    }
  }

  const telegram = await sendTelegramNotification(
    [
      `[K.E Digital Solutions] Bayaran DuitNow QR Baharu Dihantar`,
      `No. Pesanan: ${order.orderNumber}`,
      `Pelanggan: ${order.customerName} (${order.customerEmail})`,
      `Item: ${order.itemsSummary}`,
      `Jumlah: RM ${order.totalMyr.toFixed(2)}`,
      `Rujukan QR: ${order.paymentReference}`,
      `Simpanan: ${persistedTo === 'supabase' ? 'Supabase DB' : 'Sesi Pratonton'}`,
      `Tindakan: Sahkan pindahan dan luluskan di Konsol Pentadbir.`,
    ].join('\n')
  );

  return res.json({
    order,
    telegram,
    persistedTo,
  });
});

app.patch('/api/orders/:orderNumber/status', async (req, res) => {
  const { orderNumber } = req.params;
  const { status } = req.body || {};

  if (status !== 'paid' && status !== 'rejected' && status !== 'pending_verification') {
    return res.status(400).json({ error: 'Status pesanan tidak sah.' });
  }

  const order = runtimeOrders.find((o) => o.orderNumber === orderNumber);
  if (order) {
    order.status = status;
  }

  let persistedTo: 'supabase' | 'preview_session' = 'preview_session';
  let customerNameForNotice = order?.customerName || '';
  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      let { data: updated, error } = await supabase
        .from('orders')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('order_number', orderNumber)
        .select('id, customer_name')
        .maybeSingle();

      if (error && status === 'rejected') {
        const retry = await supabase
          .from('orders')
          .update({ status: 'failed', updated_at: new Date().toISOString() })
          .eq('order_number', orderNumber)
          .select('id, customer_name')
          .maybeSingle();
        updated = retry.data;
        error = retry.error;
      }

      if (!error && updated) {
        persistedTo = 'supabase';
        customerNameForNotice = customerNameForNotice || String(updated.customer_name || '');
        await supabase
          .from('payment_transactions')
          .update({
            status: status === 'paid' ? 'succeeded' : status === 'rejected' ? 'failed' : 'pending_verification',
            verified_at: status === 'paid' ? new Date().toISOString() : null,
          })
          .eq('order_id', updated.id);
      }
    } catch (err) {
      console.error('Supabase order status update fallback:', err);
    }
  }

  if (status === 'paid' || status === 'rejected') {
    await sendTelegramNotification(
      `[K.E Digital Solutions] Kemas Kini Status Pesanan\nNo. Pesanan: ${orderNumber}\nStatus Baharu: ${status === 'paid' ? 'DISAHKAN (LUNAS)' : 'DITOLAK'}\nPelanggan: ${customerNameForNotice || '-'}`
    );
  }

  return res.json({ ok: true, orderNumber, status, persistedTo });
});

app.put('/api/settings', async (req, res) => {
  const body = req.body || {};
  const nextSettings: SiteSettings = {
    businessName: String(body.businessName || runtimeSiteSettings.businessName).slice(0, 120),
    founderName: String(body.founderName || runtimeSiteSettings.founderName).slice(0, 120),
    tagline: String(body.tagline || runtimeSiteSettings.tagline).slice(0, 200),
    whatsappNumber: String(body.whatsappNumber || runtimeSiteSettings.whatsappNumber).slice(0, 30),
    contactEmail: String(body.contactEmail || runtimeSiteSettings.contactEmail).slice(0, 160),
    locationLabel: String(body.locationLabel || runtimeSiteSettings.locationLabel).slice(0, 160),
    announcementText: String(body.announcementText || runtimeSiteSettings.announcementText).slice(0, 240),
    qrAccountName: String(body.qrAccountName || runtimeSiteSettings.qrAccountName).slice(0, 120),
    qrBankLabel: String(body.qrBankLabel || runtimeSiteSettings.qrBankLabel).slice(0, 120),
    qrImageUrl: String(body.qrImageUrl || '').slice(0, 500),
  };

  runtimeSiteSettings = nextSettings;

  let persistedTo = 'preview_session';
  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      const { error } = await supabase
        .from('site_settings')
        .upsert({
          key: 'hub_site_settings',
          value: nextSettings,
          updated_at: new Date().toISOString(),
        });
      if (!error) {
        persistedTo = 'supabase';
      }
    } catch (err) {
      console.error('Supabase site_settings upsert skipped:', err);
    }
  }

  return res.json({ settings: nextSettings, persistedTo });
});

app.get('/api/preview/inquiries', async (_req, res) => {
  const supabase = getSupabaseAdmin();
  let inquiriesToReturn = runtimeInquiries;
  let ordersToReturn = runtimeOrders;

  if (supabase) {
    try {
      const [{ data: dbInquiries }, { data: dbOrders }, { data: settingsRow }] = await Promise.all([
        supabase
          .from('service_inquiries')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50),
        supabase
          .from('orders')
          .select('*, order_items(item_title), payment_transactions(transfer_reference)')
          .order('created_at', { ascending: false })
          .limit(50),
        supabase.from('site_settings').select('value').eq('key', 'hub_site_settings').maybeSingle(),
      ]);

      if (settingsRow?.value && typeof settingsRow.value === 'object') {
        runtimeSiteSettings = { ...runtimeSiteSettings, ...(settingsRow.value as Partial<SiteSettings>) };
      }

      if (dbInquiries && dbInquiries.length > 0) {
        const mappedInquiries: ServiceInquiry[] = dbInquiries.map((row) => ({
          id: String(row.id),
          inquiryType: (row.inquiry_type || 'general') as ServiceInquiry['inquiryType'],
          fullName: String(row.full_name || ''),
          email: String(row.email || ''),
          phone: String(row.phone || ''),
          organization: String(row.organization || ''),
          servicePackage: String(row.service_package || ''),
          budgetRange: String(row.budget_range || ''),
          message: String(row.message || ''),
          status: (row.status || 'new') as ServiceInquiry['status'],
          createdAt: String(row.created_at || '').replace('T', ' ').slice(0, 16) + ' UTC',
        }));
        inquiriesToReturn = mappedInquiries;
      }

      if (dbOrders && dbOrders.length > 0) {
        const mappedOrders: DemoOrder[] = dbOrders.map((row) => {
          const items = Array.isArray(row.order_items) ? row.order_items : [];
          const txs = Array.isArray(row.payment_transactions) ? row.payment_transactions : [];
          const rawStatus = String(row.status || 'pending_verification');
          const mappedStatus: DemoOrder['status'] =
            rawStatus === 'paid'
              ? 'paid'
              : rawStatus === 'failed' || rawStatus === 'rejected'
                ? 'rejected'
                : rawStatus === 'pending_payment' || rawStatus === 'awaiting_qr_payment'
                  ? 'awaiting_qr_payment'
                  : 'pending_verification';
          return {
            id: String(row.id),
            orderNumber: String(row.order_number),
            customerName: String(row.customer_name || ''),
            customerEmail: String(row.customer_email || ''),
            itemsSummary:
              items.map((i: { item_title?: string }) => i.item_title).filter(Boolean).join(', ') ||
              'Pesanan Kedai Digital',
            subtotalMyr: Number(row.subtotal_myr ?? 0),
            discountMyr: Number(row.discount_myr ?? 0),
            totalMyr: Number(row.total_myr ?? 0),
            gateway: 'duitnow_qr',
            paymentReference: txs[0]?.transfer_reference ? String(txs[0].transfer_reference) : undefined,
            status: mappedStatus,
            createdAt: String(row.created_at || '').replace('T', ' ').slice(0, 16) + ' MYT',
          };
        });
        ordersToReturn = mappedOrders;
      }
    } catch (err) {
      console.error('Supabase sync read skipped:', err);
    }
  }

  res.json({
    inquiries: inquiriesToReturn,
    orders: ordersToReturn,
    enrollments: runtimeEnrollments,
    settings: runtimeSiteSettings,
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`K.E Digital Solutions Hub running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
