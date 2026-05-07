import { Hono } from 'hono';
import { cors } from "hono/cors";
import { drizzle } from 'drizzle-orm/d1';
import { eq, desc } from 'drizzle-orm';
import * as schema from './database/schema';

type Bindings = {
  DB: D1Database;
  BUCKET: R2Bucket;
  ADMIN_PASSWORD: string;
};

const app = new Hono<{ Bindings: Bindings }>().basePath('api');

app.use(cors({ origin: "*" }));

// ── DB helper ──────────────────────────────────────────────────────────────
function db(c: { env: Bindings }) {
  return drizzle(c.env.DB, { schema });
}

// ── Init DB (idempotent, safe to call on every request) ────────────────────
let _initDone = false;
async function initDb(DB: D1Database) {
  if (_initDone) return; // cache in-process — D1 Workers restart occasionally but avoids per-request cost
  const stmts = [
    `CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY, customer TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '',
      products TEXT NOT NULL, total REAL NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
      payment TEXT NOT NULL DEFAULT 'M-Pesa', notes TEXT DEFAULT '', created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
      price REAL NOT NULL, original_price REAL, image TEXT NOT NULL DEFAULT '/prod-shirt.jpg',
      images TEXT DEFAULT '[]', video TEXT DEFAULT '', category TEXT NOT NULL DEFAULT 'escolar',
      sizes TEXT NOT NULL DEFAULT '["nr4","nr6","nr8","nr10","nr12","nr14","nr16","XS","S","M","L","XL","XXL"]',
      colors TEXT NOT NULL DEFAULT '[]', rating REAL NOT NULL DEFAULT 4.5,
      reviews INTEGER NOT NULL DEFAULT 0, in_stock INTEGER NOT NULL DEFAULT 1,
      featured INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '', slug TEXT NOT NULL UNIQUE, sort_order INTEGER NOT NULL DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL DEFAULT '',
      phone TEXT DEFAULT '', address TEXT DEFAULT '',
      total_orders INTEGER NOT NULL DEFAULT 0, total_spent REAL NOT NULL DEFAULT 0,
      last_login TEXT, created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY, value TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS custom_orders (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '', institution TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL DEFAULT 'bordado', description TEXT NOT NULL DEFAULT '',
      quantity INTEGER NOT NULL DEFAULT 1, images TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'pending', notes TEXT DEFAULT '',
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL
    )`,
  ];
  for (const sql of stmts) {
    await DB.prepare(sql).run();
  }
  // Default settings
  const defaults: [string, string][] = [
    ['site_name','Zero Graus'],['site_tagline','Uniformes & Equipamentos'],
    ['site_accent','#1D4ED8'],['site_accent_light','#EFF6FF'],
    ['site_primary','#0A0A0A'],['site_background','#F7F7F7'],
    ['whatsapp','+258848304000'],['email_contact','info@zerograus.co.mz'],
    ['address','Maputo, Moçambique'],['currency','MT'],
    ['delivery_fee','150'],['free_delivery_threshold','2000'],
    ['hero_title','Uniformes de Qualidade'],['hero_subtitle','Para escolas, empresas e equipas'],
  ];
  for (const [key, value] of defaults) {
    await DB.prepare(`INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`)
      .bind(key, value).run();
  }
  _initDone = true;
}

// ── Auth helpers ───────────────────────────────────────────────────────────
async function signToken(password: string): Promise<string> {
  const payload = btoa(JSON.stringify({ sub: 'admin', iat: Date.now() }));
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(password),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  const sigB64 = btoa(String.fromCharCode(...new Uint8Array(sig)));
  return `${payload}.${sigB64}`;
}

async function verifyToken(token: string, password: string): Promise<boolean> {
  try {
    const [payload, sigB64] = token.split('.');
    if (!payload || !sigB64) return false;
    const key = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode(password),
      { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']
    );
    const sigBytes = Uint8Array.from(atob(sigB64), c => c.charCodeAt(0));
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, new TextEncoder().encode(payload));
    if (!valid) return false;
    const { iat } = JSON.parse(atob(payload));
    return Date.now() - iat < 7 * 24 * 60 * 60 * 1000; // 7 days
  } catch { return false; }
}

/** Middleware: verifica Bearer token admin */
async function requireAdmin(c: any, next: () => Promise<void>) {
  const auth  = c.req.header('Authorization') || '';
  const token = auth.replace('Bearer ', '').trim();
  if (!token) return c.json({ error: 'Não autorizado' }, 401);
  const valid = await verifyToken(token, c.env.ADMIN_PASSWORD);
  if (!valid) return c.json({ error: 'Token inválido' }, 401);
  await next();
}

// ── PING ──────────────────────────────────────────────────────────────────
app.get('/ping', (c) => c.json({ ok: true, ts: Date.now() }));

// ── INIT ──────────────────────────────────────────────────────────────────
app.get('/init', async (c) => {
  _initDone = false; // force re-run
  await initDb(c.env.DB);
  return c.json({ ok: true });
});

// ── ADMIN AUTH ─────────────────────────────────────────────────────────────
app.post('/admin/login', async (c) => {
  const { password } = await c.req.json<{ password: string }>();
  if (!password || password !== c.env.ADMIN_PASSWORD) {
    return c.json({ error: 'Palavra-passe inválida' }, 401);
  }
  const token = await signToken(c.env.ADMIN_PASSWORD);
  return c.json({ token });
});

app.post('/admin/verify', async (c) => {
  const auth  = c.req.header('Authorization') || '';
  const token = auth.replace('Bearer ', '').trim();
  if (!token) return c.json({ ok: false }, 401);
  const valid = await verifyToken(token, c.env.ADMIN_PASSWORD);
  return valid ? c.json({ ok: true }) : c.json({ ok: false }, 401);
});

// ── SETTINGS (GET público, PUT protegido) ──────────────────────────────────
app.get('/settings', async (c) => {
  await initDb(c.env.DB);
  try {
    const rows = await db(c).select().from(schema.settings);
    const out: Record<string, string> = {};
    rows.forEach(r => { out[r.key] = r.value; });
    return c.json(out, 200, { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' });
  } catch { return c.json({}); }
});

app.put('/settings', requireAdmin, async (c) => {
  await initDb(c.env.DB);
  const body = await c.req.json<Record<string, string>>();
  try {
    for (const [key, value] of Object.entries(body)) {
      if (typeof value === 'string') {
        await db(c).insert(schema.settings).values({ key, value })
          .onConflictDoUpdate({ target: schema.settings.key, set: { value } });
      }
    }
    return c.json({ ok: true });
  } catch { return c.json({ error: 'Erro ao guardar' }, 500); }
});

// ── ORDERS ─────────────────────────────────────────────────────────────────
app.get('/orders/stats', async (c) => {
  await initDb(c.env.DB);
  const [orders, users, products, customs] = await Promise.all([
    db(c).select().from(schema.orders),
    db(c).select().from(schema.users),
    db(c).select().from(schema.products),
    db(c).select().from(schema.customOrders),
  ]);
  const active  = orders.filter(o => o.status !== 'cancelled');
  const revenue = active.reduce((s, o) => s + o.total, 0);
  const byStatus: Record<string, number> = {};
  orders.forEach(o => { byStatus[o.status] = (byStatus[o.status] || 0) + 1; });
  return c.json({
    totalOrders: orders.length,
    totalCustomOrders: customs.length,
    revenue,
    totalUsers: users.length,
    totalProducts: products.length,
    byStatus,
  });
});

// GET order by ID (rastreamento público)
app.get('/orders/:id', async (c) => {
  await initDb(c.env.DB);
  const id = c.req.param('id');
  try {
    const order = await db(c).select().from(schema.orders).where(eq(schema.orders.id, id));
    if (order.length === 0) return c.json({ error: 'Encomenda não encontrada' }, 404);
    const o = order[0];
    return c.json({
      id: o.id, customer: o.customer, phone: o.phone,
      status: o.status, payment: o.payment, total: o.total,
      products: JSON.parse(o.products || '[]'), createdAt: o.createdAt,
    });
  } catch { return c.json({ error: 'Erro' }, 500); }
});

app.get('/orders', async (c) => {
  await initDb(c.env.DB);
  const rows = await db(c).select().from(schema.orders).orderBy(desc(schema.orders.createdAt));
  return c.json(rows.map(r => ({ ...r, products: JSON.parse(r.products || '[]') })));
});

app.post('/orders', async (c) => {
  const body = await c.req.json();
  await initDb(c.env.DB);
  const id  = `ENC-${Date.now().toString().slice(-6)}`;
  const now = new Date().toISOString();
  await db(c).insert(schema.orders).values({
    id, customer: body.customer || '', phone: body.phone || '',
    email: body.email || '', address: body.address || '',
    products: JSON.stringify(body.products || []),
    total: body.total || 0, status: body.status || 'pending',
    payment: body.payment || 'M-Pesa', notes: body.notes || '', createdAt: now,
  });
  return c.json({ id });
});

app.put('/orders/:id', async (c) => {
  const id   = c.req.param('id');
  const body = await c.req.json();
  await initDb(c.env.DB);
  const update: Partial<typeof schema.orders.$inferInsert> = {};
  if (body.status  !== undefined) update.status = body.status;
  if (body.notes   !== undefined) update.notes  = body.notes;
  await db(c).update(schema.orders).set(update).where(eq(schema.orders.id, id));
  return c.json({ ok: true });
});

app.delete('/orders/:id', async (c) => {
  await initDb(c.env.DB);
  await db(c).delete(schema.orders).where(eq(schema.orders.id, c.req.param('id')));
  return c.json({ ok: true });
});

// ── CHECKOUT ──────────────────────────────────────────────────────────────
app.post('/checkout', async (c) => {
  await initDb(c.env.DB);
  const body = await c.req.json();
  if (!body.name || !body.phone || !body.address || !body.items?.length) {
    return c.json({ error: 'Dados inválidos' }, 400);
  }
  const now     = new Date().toISOString();
  const orderId = 'ZG-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  try {
    await db(c).insert(schema.orders).values({
      id: orderId, customer: body.name, phone: body.phone,
      email: body.email || '', address: body.address,
      products: JSON.stringify(body.items),
      total: body.total || 0, status: 'pending',
      payment: body.payment || 'M-Pesa', notes: body.notes || '', createdAt: now,
    });
    return c.json({ orderId, success: true });
  } catch (e) {
    console.error('Checkout error:', e);
    return c.json({ error: 'Erro ao processar encomenda' }, 500);
  }
});

// ── PRODUCTS ───────────────────────────────────────────────────────────────
app.get('/products', async (c) => {
  await initDb(c.env.DB);
  const rows = await db(c).select().from(schema.products).orderBy(desc(schema.products.createdAt));
  return c.json(
    rows.map(r => ({
      ...r,
      sizes:  JSON.parse(r.sizes  || '[]'),
      colors: JSON.parse(r.colors || '[]'),
      images: JSON.parse(r.images || '[]'),
    })),
    200,
    { 'Cache-Control': 'public, max-age=30, stale-while-revalidate=120' }
  );
});

app.post('/products', async (c) => {
  const body = await c.req.json();
  await initDb(c.env.DB);
  const id  = body.id || `prod-${Date.now()}`;
  const now = new Date().toISOString();
  await db(c).insert(schema.products).values({
    id, name: body.name, description: body.description || '',
    price: body.price, originalPrice: body.originalPrice || null,
    image: body.image || '/prod-shirt.jpg',
    images: JSON.stringify(body.images || []),
    video: body.video || '', category: body.category || 'escolar',
    sizes: JSON.stringify(body.sizes || ["nr4","nr6","nr8","nr10","nr12","nr14","nr16","XS","S","M","L","XL","XXL"]),
    colors: JSON.stringify(body.colors || []),
    rating: body.rating || 4.5, reviews: body.reviews || 0,
    inStock: body.inStock !== false, featured: body.featured || false,
    createdAt: now, updatedAt: now,
  });
  return c.json({ id });
});

app.put('/products/:id', async (c) => {
  const id   = c.req.param('id');
  const body = await c.req.json();
  await initDb(c.env.DB);
  const now = new Date().toISOString();
  const update: Partial<typeof schema.products.$inferInsert> = { updatedAt: now };
  if (body.name          !== undefined) update.name          = body.name;
  if (body.description   !== undefined) update.description   = body.description;
  if (body.price         !== undefined) update.price         = body.price;
  if (body.originalPrice !== undefined) update.originalPrice = body.originalPrice || null;
  if (body.image         !== undefined) update.image         = body.image;
  if (body.images        !== undefined) update.images        = JSON.stringify(body.images);
  if (body.video         !== undefined) update.video         = body.video;
  if (body.category      !== undefined) update.category      = body.category;
  if (body.sizes         !== undefined) update.sizes         = JSON.stringify(body.sizes);
  if (body.colors        !== undefined) update.colors        = JSON.stringify(body.colors);
  if (body.inStock       !== undefined) update.inStock       = body.inStock;
  if (body.featured      !== undefined) update.featured      = body.featured;
  if (body.rating        !== undefined) update.rating        = body.rating;
  await db(c).update(schema.products).set(update).where(eq(schema.products.id, id));
  return c.json({ ok: true });
});

app.delete('/products/:id', async (c) => {
  await initDb(c.env.DB);
  await db(c).delete(schema.products).where(eq(schema.products.id, c.req.param('id')));
  return c.json({ ok: true });
});

// ── UPLOAD (R2) ────────────────────────────────────────────────────────────
app.post('/upload', async (c) => {
  const formData = await c.req.formData();
  const file = formData.get('file') as File | null;
  if (!file) return c.json({ error: 'No file' }, 400);
  const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
  const key = `uploads/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  await c.env.BUCKET.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type },
  });
  return c.json({ url: `/api/media/${key}`, key });
});

app.get('/media/*', async (c) => {
  const key = c.req.path.replace('/api/media/', '');
  const obj = await c.env.BUCKET.get(key);
  if (!obj) return c.notFound();
  const headers = new Headers();
  obj.httpMetadata?.contentType && headers.set('content-type', obj.httpMetadata.contentType);
  headers.set('cache-control', 'public, max-age=31536000, immutable');
  return new Response(obj.body, { headers });
});

// ── USERS ──────────────────────────────────────────────────────────────────
app.get('/users', async (c) => {
  await initDb(c.env.DB);
  const rows = await db(c).select().from(schema.users).orderBy(desc(schema.users.createdAt));
  return c.json(rows);
});

app.post('/users/login', async (c) => {
  const body = await c.req.json<{ email: string; name?: string }>();
  await initDb(c.env.DB);
  const now      = new Date().toISOString();
  const existing = await db(c).select().from(schema.users).where(eq(schema.users.email, body.email)).limit(1);
  if (existing.length > 0) {
    await db(c).update(schema.users)
      .set({ lastLogin: now, name: body.name || existing[0].name })
      .where(eq(schema.users.email, body.email));
    return c.json({ id: existing[0].id, isNew: false });
  }
  const id = `user-${Date.now()}`;
  await db(c).insert(schema.users).values({
    id, email: body.email, name: body.name || '',
    totalOrders: 0, totalSpent: 0, lastLogin: now, createdAt: now,
  });
  return c.json({ id, isNew: true });
});

app.put('/users/:id', async (c) => {
  const id   = c.req.param('id');
  const body = await c.req.json();
  await initDb(c.env.DB);
  const update: Partial<typeof schema.users.$inferInsert> = {};
  if (body.name    !== undefined) update.name    = body.name;
  if (body.phone   !== undefined) update.phone   = body.phone;
  if (body.address !== undefined) update.address = body.address;
  await db(c).update(schema.users).set(update).where(eq(schema.users.id, id));
  return c.json({ ok: true });
});

// ── CATEGORIES ─────────────────────────────────────────────────────────────
app.get('/categories', async (c) => {
  await initDb(c.env.DB);
  const rows = await db(c).select().from(schema.categories).orderBy(schema.categories.sortOrder);
  return c.json(rows, 200, { 'Cache-Control': 'public, max-age=120, stale-while-revalidate=600' });
});

app.post('/categories', async (c) => {
  const body = await c.req.json();
  await initDb(c.env.DB);
  const slug = (body.slug || body.name || 'cat')
    .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  const id = slug + '-' + Date.now().toString().slice(-4);
  await db(c).insert(schema.categories).values({
    id, name: body.name, description: body.description || '',
    image: body.image || '/cat-school.jpg', slug, sortOrder: body.sortOrder ?? 0,
  });
  return c.json({ id, slug });
});

app.put('/categories/:id', async (c) => {
  const id   = c.req.param('id');
  const body = await c.req.json();
  await initDb(c.env.DB);
  const update: Partial<typeof schema.categories.$inferInsert> = {};
  if (body.name        !== undefined) update.name        = body.name;
  if (body.description !== undefined) update.description = body.description;
  if (body.image       !== undefined) update.image       = body.image;
  if (body.sortOrder   !== undefined) update.sortOrder   = body.sortOrder;
  await db(c).update(schema.categories).set(update).where(eq(schema.categories.id, id));
  return c.json({ ok: true });
});

app.delete('/categories/:id', async (c) => {
  await initDb(c.env.DB);
  await db(c).delete(schema.categories).where(eq(schema.categories.id, c.req.param('id')));
  return c.json({ ok: true });
});

// ── CUSTOM ORDERS ──────────────────────────────────────────────────────────
app.get('/custom-orders', async (c) => {
  await initDb(c.env.DB);
  const rows = await db(c).select().from(schema.customOrders).orderBy(desc(schema.customOrders.createdAt));
  return c.json(rows.map(r => ({ ...r, images: JSON.parse(r.images || '[]') })));
});

app.post('/custom-orders', async (c) => {
  await initDb(c.env.DB);
  const body = await c.req.json();
  const now  = new Date().toISOString();
  const id   = 'co-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  await db(c).insert(schema.customOrders).values({
    id, name: body.name || '', phone: body.phone || '',
    email: body.email || '', institution: body.institution || '',
    type: body.type || 'bordado', description: body.description || '',
    quantity: body.quantity ?? 1, images: JSON.stringify(body.images || []),
    status: 'pending', notes: body.notes || '', createdAt: now, updatedAt: now,
  });
  return c.json({ id });
});

app.put('/custom-orders/:id', async (c) => {
  const id   = c.req.param('id');
  const body = await c.req.json();
  await initDb(c.env.DB);
  const update: Partial<typeof schema.customOrders.$inferInsert> = { updatedAt: new Date().toISOString() };
  if (body.status      !== undefined) update.status      = body.status;
  if (body.notes       !== undefined) update.notes       = body.notes;
  if (body.name        !== undefined) update.name        = body.name;
  if (body.phone       !== undefined) update.phone       = body.phone;
  if (body.institution !== undefined) update.institution = body.institution;
  if (body.description !== undefined) update.description = body.description;
  if (body.quantity    !== undefined) update.quantity    = body.quantity;
  if (body.images      !== undefined) update.images      = JSON.stringify(body.images);
  await db(c).update(schema.customOrders).set(update).where(eq(schema.customOrders.id, id));
  return c.json({ ok: true });
});

app.delete('/custom-orders/:id', async (c) => {
  await initDb(c.env.DB);
  await db(c).delete(schema.customOrders).where(eq(schema.customOrders.id, c.req.param('id')));
  return c.json({ ok: true });
});

export default app;
