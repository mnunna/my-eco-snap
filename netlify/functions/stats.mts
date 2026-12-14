import type { Config } from "@netlify/functions";
import { sql } from "drizzle-orm";
import { db } from "../../db/index.js";

function validTimeZone(tz: string | null): string {
  if (!tz) return "UTC";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return tz;
  } catch {
    return "UTC";
  }
}

// Live counts for the /stats dashboard.
export default async (req: Request) => {
  const tz = validTimeZone(new URL(req.url).searchParams.get("tz"));

  const [totals] = (
    await db.execute(sql`
      SELECT
        COUNT(*)::int AS total_opens,
        COUNT(DISTINCT visitor_id)::int AS unique_visitors,
        COUNT(DISTINCT visitor_id) FILTER (
          WHERE (created_at AT TIME ZONE ${tz})::date = (now() AT TIME ZONE ${tz})::date
        )::int AS unique_today,
        COUNT(*) FILTER (
          WHERE (created_at AT TIME ZONE ${tz})::date = (now() AT TIME ZONE ${tz})::date
        )::int AS opens_today,
        COUNT(DISTINCT visitor_id) FILTER (WHERE created_at > now() - interval '1 hour')::int AS unique_last_hour,
        COUNT(DISTINCT visitor_id) FILTER (WHERE created_at > now() - interval '5 minutes')::int AS active_now
      FROM visits
    `)
  ).rows as Record<string, number>[];

  // New people per hour over the last 12 hours (first time each device was seen).
  const hourly = (
    await db.execute(sql`
      WITH firsts AS (
        SELECT visitor_id, MIN(created_at) AS first_seen FROM visits GROUP BY visitor_id
      ), hours AS (
        SELECT generate_series(
          date_trunc('hour', now() AT TIME ZONE ${tz}) - interval '11 hours',
          date_trunc('hour', now() AT TIME ZONE ${tz}),
          interval '1 hour'
        ) AS hour
      )
      SELECT to_char(h.hour, 'YYYY-MM-DD"T"HH24:00') AS hour, COUNT(f.visitor_id)::int AS new_people
      FROM hours h
      LEFT JOIN firsts f ON date_trunc('hour', f.first_seen AT TIME ZONE ${tz}) = h.hour
      GROUP BY h.hour
      ORDER BY h.hour
    `)
  ).rows;

  const sources = (
    await db.execute(sql`
      SELECT source, COUNT(DISTINCT visitor_id)::int AS people
      FROM visits GROUP BY source ORDER BY people DESC LIMIT 10
    `)
  ).rows;

  return Response.json(
    { ...totals, hourly, sources, timeZone: tz, updatedAt: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } },
  );
};

export const config: Config = { path: "/api/stats" };
