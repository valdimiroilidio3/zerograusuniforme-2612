import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

// ── Orders ────────────────────────────────────────────────────────────────
export const orders = sqliteTable("orders", {
  id:         text("id").primaryKey(),
  customer:   text("customer").notNull(),
  phone:      text("phone").notNull().default(""),
  email:      text("email").notNull().default(""),
  address:    text("address").notNull().default(""),
  products:   text("products").notNull(), // JSON array of strings
  total:      real("total").notNull(),
  status:     text("status").notNull().default("pending"),
  payment:    text("payment").notNull().default("M-Pesa"),
  notes:      text("notes").default(""),
  createdAt:  text("created_at").notNull(),
});

// ── Products ──────────────────────────────────────────────────────────────
export const products = sqliteTable("products", {
  id:            text("id").primaryKey(),
  name:          text("name").notNull(),
  description:   text("description").notNull().default(""),
  price:         real("price").notNull(),
  originalPrice: real("original_price"),
  image:         text("image").notNull().default("/prod-shirt.jpg"),
  images:        text("images").default("[]"), // JSON array of image URLs
  video:         text("video").default(""),
  category:      text("category").notNull().default("escolar"),
  sizes:         text("sizes").notNull().default('["P","M","G","GG"]'), // JSON
  colors:        text("colors").notNull().default("[]"), // JSON
  rating:        real("rating").notNull().default(4.5),
  reviews:       integer("reviews").notNull().default(0),
  inStock:       integer("in_stock", { mode: "boolean" }).notNull().default(true),
  featured:      integer("featured", { mode: "boolean" }).notNull().default(false),
  createdAt:     text("created_at").notNull(),
  updatedAt:     text("updated_at").notNull(),
});

// ── Categories ────────────────────────────────────────────────────────────
export const categories = sqliteTable("categories", {
  id:          text("id").primaryKey(),
  name:        text("name").notNull(),
  description: text("description").notNull().default(""),
  image:       text("image").notNull().default(""),
  slug:        text("slug").notNull().unique(),
  sortOrder:   integer("sort_order").notNull().default(0),
});

// ── Users (customers who logged in with email) ────────────────────────────
export const users = sqliteTable("users", {
  id:          text("id").primaryKey(),
  email:       text("email").notNull().unique(),
  name:        text("name").notNull().default(""),
  phone:       text("phone").default(""),
  address:     text("address").default(""),
  totalOrders: integer("total_orders").notNull().default(0),
  totalSpent:  real("total_spent").notNull().default(0),
  lastLogin:   text("last_login"),
  createdAt:   text("created_at").notNull(),
});

// ── Site Settings ─────────────────────────────────────────────────────────
export const settings = sqliteTable("settings", {
  key:   text("key").primaryKey(),
  value: text("value").notNull(),
});

// ── Custom Orders (bordados / estampagens personalizadas) ─────────────────
export const customOrders = sqliteTable("custom_orders", {
  id:           text("id").primaryKey(),
  name:         text("name").notNull(),
  phone:        text("phone").notNull().default(""),
  email:        text("email").notNull().default(""),
  institution:  text("institution").notNull().default(""),   // escola / empresa
  type:         text("type").notNull().default("bordado"),   // bordado | estampagem | outro
  description:  text("description").notNull().default(""),  // detalhe do pedido
  quantity:     integer("quantity").notNull().default(1),
  images:       text("images").notNull().default("[]"),      // JSON array of R2 URLs
  status:       text("status").notNull().default("pending"), // pending | reviewing | approved | done | cancelled
  notes:        text("notes").default(""),                   // notas internas
  createdAt:    text("created_at").notNull(),
  updatedAt:    text("updated_at").notNull(),
});
