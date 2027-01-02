import { relations, sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { make, municipality } from "./reference";

export const side = pgEnum("side", ["left", "right"]);
export const condition = pgEnum("condition", ["like_new", "good", "fair"]);
export const partRequestStatus = pgEnum("part_request_status", [
  "open",
  "closed",
]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
};

// Having a profile is what makes a user a seller, so one account can both buy
// and sell.
export const sellerProfile = pgTable("seller_profile", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  businessName: text("business_name").notNull(),
  // International format, ready for wa.me once the "+" is removed. Never send it
  // to public pages or signed-out users.
  whatsapp: text("whatsapp").notNull(),
  municipalityId: text("municipality_id")
    .notNull()
    .references(() => municipality.id),
  ...timestamps,
});

export const sellerMake = pgTable(
  "seller_make",
  {
    sellerId: text("seller_id")
      .notNull()
      .references(() => sellerProfile.userId, { onDelete: "cascade" }),
    makeId: text("make_id")
      .notNull()
      .references(() => make.id),
  },
  (table) => [primaryKey({ columns: [table.sellerId, table.makeId] })],
);

export const partRequest = pgTable(
  "part_request",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    buyerId: text("buyer_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    part: text("part").notNull(),
    makeId: text("make_id")
      .notNull()
      .references(() => make.id),
    model: text("model").notNull(),
    year: smallint("year").notNull(),
    // Null when the part has no side, such as a radiator.
    side: side("side"),
    municipalityId: text("municipality_id")
      .notNull()
      .references(() => municipality.id),
    note: text("note"),
    status: partRequestStatus("status").default("open").notNull(),
    ...timestamps,
  },
  (table) => [
    // What a seller sees: open part requests for a make, newest first.
    index("part_request_make_status_created_idx").on(
      table.makeId,
      table.status,
      table.createdAt,
    ),
    index("part_request_buyer_created_idx").on(
      table.buyerId,
      table.createdAt,
    ),
  ],
);

export const quote = pgTable(
  "quote",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    partRequestId: uuid("part_request_id")
      .notNull()
      .references(() => partRequest.id, { onDelete: "cascade" }),
    sellerId: text("seller_id")
      .notNull()
      .references(() => sellerProfile.userId, { onDelete: "cascade" }),
    // US dollars in cents, to avoid rounding errors.
    priceCents: integer("price_cents").notNull(),
    condition: condition("condition").notNull(),
    note: text("note"),
    ...timestamps,
  },
  (table) => [
    // One quote per seller and part request; it also serves lookups by request.
    unique().on(table.partRequestId, table.sellerId),
    index("quote_seller_created_idx").on(
      table.sellerId,
      table.createdAt,
    ),
    check("quote_price_positive", sql`${table.priceCents} > 0`),
  ],
);

export const sellerProfileRelations = relations(
  sellerProfile,
  ({ one, many }) => ({
    user: one(user, { fields: [sellerProfile.userId], references: [user.id] }),
    municipality: one(municipality, {
      fields: [sellerProfile.municipalityId],
      references: [municipality.id],
    }),
    makes: many(sellerMake),
    quotes: many(quote),
  }),
);

export const sellerMakeRelations = relations(sellerMake, ({ one }) => ({
  seller: one(sellerProfile, {
    fields: [sellerMake.sellerId],
    references: [sellerProfile.userId],
  }),
  make: one(make, { fields: [sellerMake.makeId], references: [make.id] }),
}));

export const partRequestRelations = relations(partRequest, ({ one, many }) => ({
  buyer: one(user, { fields: [partRequest.buyerId], references: [user.id] }),
  make: one(make, { fields: [partRequest.makeId], references: [make.id] }),
  municipality: one(municipality, {
    fields: [partRequest.municipalityId],
    references: [municipality.id],
  }),
  quotes: many(quote),
}));

export const quoteRelations = relations(quote, ({ one }) => ({
  partRequest: one(partRequest, {
    fields: [quote.partRequestId],
    references: [partRequest.id],
  }),
  seller: one(sellerProfile, {
    fields: [quote.sellerId],
    references: [sellerProfile.userId],
  }),
}));
