import {
  pgTable,
  uuid,
  varchar,
  text,
  jsonb,
  boolean,
  integer,
  doublePrecision,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import type { RecipeCriteria, RecipeContent, FridgeSuggestContent } from "@/types";

// Les clés JS sont en snake_case pour matcher directement les types frontend
// (FridgeItem, Recipe, ShoppingItem) et la sérialisation JSON des routes API.

// profiles.id = neon_auth."user".id (UUID) — pas de FK dure vers le schéma managé neon_auth
export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  display_name: varchar("display_name", { length: 100 }),
  stripe_customer_id: varchar("stripe_customer_id", { length: 255 }),
  stripe_subscription_id: varchar("stripe_subscription_id", { length: 255 }),
  subscription_status: varchar("subscription_status", { length: 20 }).notNull().default("beta"),
  created_at: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true, mode: "string" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date().toISOString()),
});

export const recipes = pgTable(
  "recipes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    title: text("title").notNull().default(""),
    status: varchar("status", { length: 20 }).notNull().default("pending"),
    criteria: jsonb("criteria").$type<RecipeCriteria>().notNull(),
    content: jsonb("content").$type<RecipeContent | FridgeSuggestContent>(),
    is_favorite: boolean("is_favorite").notNull().default(false),
    created_at: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date().toISOString()),
  },
  (t) => [
    index("idx_recipes_user_id").on(t.user_id),
    index("idx_recipes_status").on(t.status),
    index("idx_recipes_favorite").on(t.user_id, t.is_favorite),
    index("idx_recipes_created").on(t.user_id, t.created_at),
  ],
);

export const fridge_items = pgTable(
  "fridge_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    nom: text("nom").notNull(),
    quantite: doublePrecision("quantite"),
    unite: varchar("unite", { length: 50 }),
    categorie: varchar("categorie", { length: 100 }),
    created_at: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date().toISOString()),
  },
  (t) => [
    index("idx_fridge_user_id").on(t.user_id),
    index("idx_fridge_categorie").on(t.user_id, t.categorie),
  ],
);

export const shopping_list_items = pgTable(
  "shopping_list_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    nom: text("nom").notNull(),
    quantite: text("quantite"),
    categorie: varchar("categorie", { length: 100 }),
    checked: boolean("checked").notNull().default(false),
    ordre: integer("ordre").notNull().default(0),
    created_at: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
  },
  (t) => [
    index("idx_shopping_user_id").on(t.user_id),
    index("idx_shopping_checked").on(t.user_id, t.checked),
    index("idx_shopping_ordre").on(t.user_id, t.ordre),
  ],
);
