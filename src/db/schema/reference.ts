import { relations } from "drizzle-orm";
import { pgTable, primaryKey, text, unique } from "drizzle-orm/pg-core";

// Fixed lists that feed the searchable selectors. They are filled by a
// migration, so every environment has the same rows and ids.

export const department = pgTable("department", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
});

// The 262 municipalities people know by name. Since the 2024 reform they are
// officially "districts" grouped into 44 larger municipalities.
export const municipality = pgTable(
  "municipality",
  {
    id: text("id").primaryKey(),
    departmentId: text("department_id")
      .notNull()
      .references(() => department.id),
    name: text("name").notNull(),
  },
  (table) => [unique().on(table.departmentId, table.name)],
);

export const make = pgTable("make", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
});

// Suggestions only: a part request stores its model as text, so a model that is
// missing here never blocks anyone.
export const model = pgTable(
  "model",
  {
    makeId: text("make_id")
      .notNull()
      .references(() => make.id),
    name: text("name").notNull(),
  },
  (table) => [primaryKey({ columns: [table.makeId, table.name] })],
);

export const departmentRelations = relations(department, ({ many }) => ({
  municipalities: many(municipality),
}));

export const municipalityRelations = relations(municipality, ({ one }) => ({
  department: one(department, {
    fields: [municipality.departmentId],
    references: [department.id],
  }),
}));

export const makeRelations = relations(make, ({ many }) => ({
  models: many(model),
}));

export const modelRelations = relations(model, ({ one }) => ({
  make: one(make, { fields: [model.makeId], references: [make.id] }),
}));
