import {
  boolean,
  customType,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

/** Imóveis do portfólio. Edite pelo painel em /admin. */
export const properties = pgTable("properties", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  cardSubtitle: text("card_subtitle"),
  cardBadge: text("card_badge"),
  cardSummary: text("card_summary"),
  /** apartamento | cobertura | casa | studio | terreno */
  type: text("type").notNull(),
  /** venda | aluguel */
  purpose: text("purpose").notNull(),
  /** alto-padrao | lancamento | investimento */
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  customTags: jsonb("custom_tags").$type<string[]>().notNull().default([]),
  price: integer("price").notNull(),
  priceFrom: boolean("price_from").notNull().default(false),
  condoFee: integer("condo_fee"),
  iptu: integer("iptu"),
  neighborhood: text("neighborhood").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull().default("SP"),
  area: integer("area").notNull(),
  landArea: integer("land_area"),
  bedrooms: integer("bedrooms").notNull().default(0),
  suites: integer("suites").notNull().default(0),
  bathrooms: integer("bathrooms").notNull().default(0),
  parking: integer("parking").notNull().default(0),
  featured: boolean("featured").notNull().default(false),
  published: boolean("published").notNull().default(true),
  summary: text("summary").notNull(),
  description: text("description").notNull(),
  features: jsonb("features").$type<string[]>().notNull().default([]),
  highlights: jsonb("highlights").$type<{ title: string; description: string }[]>().notNull().default([]),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  videoUrl: text("video_url"),
  isDemo: boolean("is_demo").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/** Contatos recebidos pelos formulários do site. */
export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  interest: text("interest").notNull(),
  message: text("message"),
  propertyCode: text("property_code"),
  source: text("source"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/** Depoimentos de clientes (somente os ativos aparecem no site). Edite pelo painel em /admin. */
export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  /** Contexto do cliente, ex.: "Comprador em Boa Viagem". */
  role: text("role"),
  quote: text("quote").notNull(),
  /** Nota de 1 a 5. */
  rating: integer("rating").notNull().default(5),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/** Imagens enviadas pelo painel administrativo. */
export const media = pgTable("media", {
  id: uuid("id").primaryKey().defaultRandom(),
  mime: text("mime").notNull(),
  data: bytea("data").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/** Pequenas flags internas (ex.: dados demonstrativos já carregados). */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export type Property = typeof properties.$inferSelect;
export type NewProperty = typeof properties.$inferInsert;
export type Lead = typeof leads.$inferSelect;
export type Testimonial = typeof testimonials.$inferSelect;
