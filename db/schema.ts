import { pgTable, serial, text, timestamp, boolean, index } from "drizzle-orm/pg-core";

// One row each time someone opens EcoSnap (e.g. after scanning the QR code).
export const visits = pgTable(
  "visits",
  {
    id: serial().primaryKey(),
    visitorId: text("visitor_id").notNull(),
    source: text("source").notNull().default("direct"),
    installed: boolean("installed").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("visits_created_at_idx").on(t.createdAt), index("visits_visitor_id_idx").on(t.visitorId)],
);
