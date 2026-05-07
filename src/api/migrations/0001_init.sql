CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customer TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  products TEXT NOT NULL,
  total REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  payment TEXT NOT NULL DEFAULT 'M-Pesa',
  notes TEXT DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price REAL NOT NULL,
  original_price REAL,
  image TEXT NOT NULL DEFAULT '/prod-shirt.jpg',
  images TEXT DEFAULT '[]',
  video TEXT DEFAULT '',
  category TEXT NOT NULL DEFAULT 'escolar',
  sizes TEXT NOT NULL DEFAULT '["P","M","G","GG"]',
  colors TEXT NOT NULL DEFAULT '[]',
  rating REAL NOT NULL DEFAULT 4.5,
  reviews INTEGER NOT NULL DEFAULT 0,
  in_stock INTEGER NOT NULL DEFAULT 1,
  featured INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  slug TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  address TEXT DEFAULT '',
  total_orders INTEGER NOT NULL DEFAULT 0,
  total_spent REAL NOT NULL DEFAULT 0,
  last_login TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Seed default settings
INSERT OR IGNORE INTO settings (key, value) VALUES
  ('site_name', 'Zero Graus'),
  ('site_tagline', 'Uniformes & Equipamentos'),
  ('site_accent', '#1D4ED8'),
  ('site_accent_light', '#EFF6FF'),
  ('site_primary', '#0A0A0A'),
  ('site_background', '#F7F7F7'),
  ('whatsapp', '+258849999999'),
  ('email_contact', 'info@zerograus.co.mz'),
  ('address', 'Maputo, Moçambique'),
  ('currency', 'MT'),
  ('delivery_fee', '150'),
  ('free_delivery_threshold', '2000'),
  ('hero_title', 'Uniformes de Qualidade'),
  ('hero_subtitle', 'Para escolas, empresas e equipas');

