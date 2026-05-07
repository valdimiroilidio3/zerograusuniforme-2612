// API client for Zero Graus backend

const BASE = '/api';

async function req<T>(path: string, opts?: RequestInit): Promise<T> {
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('zg_token') : null;
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};
  const r = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json', ...authHeader, ...(opts?.headers || {}) },
    ...opts,
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

// ── Orders ────────────────────────────────────────────────────────────────
export type OrderStatus = 'pending' | 'confirmed' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  customer: string;
  phone: string;
  email: string;
  address: string;
  products: string[];
  total: number;
  status: OrderStatus;
  payment: string;
  notes?: string;
  createdAt: string;
}

export interface OrderStats {
  totalOrders: number;
  revenue: number;
  totalUsers: number;
  totalProducts: number;
  byStatus: Record<string, number>;
}

export const ordersApi = {
  list: () => req<Order[]>('/orders'),
  stats: () => req<OrderStats>('/orders/stats'),
  create: (data: Partial<Order>) => req<{ id: string }>('/orders', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Order>) => req<{ ok: boolean }>(`/orders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => req<{ ok: boolean }>(`/orders/${id}`, { method: 'DELETE' }),
};

// ── Products ──────────────────────────────────────────────────────────────
export interface ApiProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  images: string[];
  video: string;
  category: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
  rating: number;
  reviews: number;
  inStock: boolean;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export const productsApi = {
  list: () => req<ApiProduct[]>('/products'),
  create: (data: Partial<ApiProduct>) => req<{ id: string }>('/products', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<ApiProduct>) => req<{ ok: boolean }>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => req<{ ok: boolean }>(`/products/${id}`, { method: 'DELETE' }),
};

// ── Users ─────────────────────────────────────────────────────────────────
export interface ApiUser {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  totalOrders: number;
  totalSpent: number;
  lastLogin: string | null;
  createdAt: string;
}

export const usersApi = {
  list: () => req<ApiUser[]>('/users'),
  login: (email: string, name?: string) => req<{ id: string; isNew: boolean }>('/users/login', {
    method: 'POST', body: JSON.stringify({ email, name }),
  }),
  update: (id: string, data: Partial<ApiUser>) => req<{ ok: boolean }>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// ── Settings ──────────────────────────────────────────────────────────────
export type SiteSettings = Record<string, string>;

export const settingsApi = {
  get: () => req<SiteSettings>('/settings'),
  update: (data: SiteSettings) => req<{ ok: boolean }>('/settings', { method: 'PUT', body: JSON.stringify(data) }),
};

// ── Categories ────────────────────────────────────────────────────────────
export interface ApiCategory {
  id: string;
  name: string;
  description: string;
  image: string;
  slug: string;
  sortOrder: number;
}

export const categoriesApi = {
  list:   () => req<ApiCategory[]>('/categories'),
  create: (data: Partial<ApiCategory>) => req<{ id: string; slug: string }>('/categories', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<ApiCategory>) => req<{ ok: boolean }>(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => req<{ ok: boolean }>(`/categories/${id}`, { method: 'DELETE' }),
};

// ── Upload ────────────────────────────────────────────────────────────────
export async function uploadFile(file: File): Promise<{ url: string; key: string }> {
  const fd = new FormData();
  fd.append('file', file);
  const r = await fetch(BASE + '/upload', { method: 'POST', body: fd });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}


// ── Custom Orders ──────────────────────────────────────────────────────────
export interface ApiCustomOrder {
  id: string;
  name: string;
  phone: string;
  email: string;
  institution: string;
  type: string;
  description: string;
  quantity: number;
  images: string[];
  status: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export const customOrdersApi = {
  list:   () => req<ApiCustomOrder[]>('/custom-orders'),
  create: (data: Partial<ApiCustomOrder>) => req<{ id: string }>('/custom-orders', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<ApiCustomOrder>) => req<{ ok: boolean }>(`/custom-orders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => req<{ ok: boolean }>(`/custom-orders/${id}`, { method: 'DELETE' }),
};

// ── Checkout ────────────────────────────────────────────────────────────
export interface CheckoutData {
  name: string;
  phone: string;
  email: string;
  address: string;
  items: Array<{ product: { id: string; name: string; price: number }; quantity: number; size: string; color: string; notes?: string }>;
  total: number;
  payment: string;
  notes?: string;
}

export interface CheckoutResponse {
  orderId: string;
  success: boolean;
}

export const checkoutApi = {
  submit: (data: CheckoutData) => req<CheckoutResponse>('/checkout', { 
    method: 'POST', 
    body: JSON.stringify(data) 
  }),
};

// ── Order Tracking ──────────────────────────────────────────────────────
export interface TrackedOrder {
  id: string;
  customer: string;
  phone: string;
  status: OrderStatus;
  payment: string;
  total: number;
  products: any[];
  createdAt: string;
}

export const orderTrackingApi = {
  get: (orderId: string) => req<TrackedOrder>(`/orders/${orderId}`),
};
