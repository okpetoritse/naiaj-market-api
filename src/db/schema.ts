import { 
  pgTable, 
  serial, 
  text, 
  numeric, 
  timestamp, 
  pgEnum, 
  boolean 
} from "drizzle-orm/pg-core";

// Enums to strictly control the types of markets and data sources
export const marketTypeEnum = pgEnum("market_type", ["OPEN_MARKET", "SUPERMARKET", "ONLINE"]);
export const sourceEnum = pgEnum("source", ["SCRAPER", "MANUAL_AGENT", "CROWDSOURCED"]);

export const markets = pgTable("markets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: marketTypeEnum("type").notNull(),
  region: text("region").notNull(), // e.g., 'Lagos', 'Abuja'
  latitude: numeric("latitude", { precision: 10, scale: 7 }).notNull(),
  longitude: numeric("longitude", { precision: 10, scale: 7 }).notNull(),
  isVerified: boolean("is_verified").default(false),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // e.g., 'Rice'
  category: text("category").notNull(), // e.g., 'Grains'
  baseUnit: text("base_unit").notNull(), // e.g., '50kg Bag'
  imageUrl: text("image_url"),
});

export const prices = pgTable("prices", {
  id: serial("id").primaryKey(),
  productId: serial("product_id").references(() => products.id).notNull(),
  marketId: serial("market_id").references(() => markets.id).notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(), // The actual ₦ value
  recordedAt: timestamp("recorded_at").defaultNow().notNull(),
  source: sourceEnum("source").notNull(),
});