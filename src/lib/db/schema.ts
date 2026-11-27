import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const vehicles = pgTable(
  "vehicles",
  {
    id: serial("id").primaryKey(),
    // Keep the explicit database constraint name used by the existing table.
    // Without this name Drizzle tries to replace `vehicles_slug_key` with a
    // differently named constraint and proposes truncating the table.
    slug: varchar("slug", { length: 100 }).notNull().unique("vehicles_slug_key"),
    make: varchar("make", { length: 60 }).notNull(),
    model: varchar("model", { length: 80 }).notNull(),
    color: varchar("color", { length: 40 }).notNull(),
    pricePerDay: integer("price_per_day"),
    currency: varchar("currency", { length: 3 }).notNull().default("MAD"),
    fuelType: varchar("fuel_type", { length: 30 }),
    transmission: varchar("transmission", { length: 30 }),
    seats: integer("seats"),
    luggage: integer("luggage"),
    description: text("description"),
    features: text("features").array().notNull().default(sql`ARRAY[]::text[]`),
    imageUrls: text("image_urls").array().notNull().default(sql`ARRAY[]::text[]`),
    featured: boolean("featured").notNull().default(false),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("vehicles_active_featured_idx").on(table.active, table.featured)],
);

export const inquiries = pgTable(
  "rental_inquiries",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 254 }).notNull(),
    phone: varchar("phone", { length: 40 }).notNull(),
    carSlug: varchar("car_slug", { length: 100 }),
    pickupDate: date("pickup_date", { mode: "string" }).notNull(),
    returnDate: date("return_date", { mode: "string" }).notNull(),
    pickupLocation: varchar("pickup_location", { length: 120 }).notNull(),
    returnLocation: varchar("return_location", { length: 120 }),
    message: text("message"),
    status: varchar("status", { length: 24 }).notNull().default("new"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("rental_inquiries_created_idx").on(table.createdAt)],
);

export type Vehicle = typeof vehicles.$inferSelect;
export type NewVehicle = typeof vehicles.$inferInsert;
export type RentalInquiry = typeof inquiries.$inferSelect;
