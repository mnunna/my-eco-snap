import type { Config } from "@netlify/functions";
import { db } from "../../db/index.js";
import { visits } from "../../db/schema.js";

// Records one open of the app. Called by the browser each time EcoSnap loads online.
export default async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  let body: { visitorId?: unknown; source?: unknown; installed?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const visitorId = typeof body.visitorId === "string" ? body.visitorId.trim().slice(0, 64) : "";
  if (!/^[A-Za-z0-9-]{8,64}$/.test(visitorId)) {
    return Response.json({ error: "Invalid visitor id" }, { status: 400 });
  }
  const rawSource = typeof body.source === "string" ? body.source.toLowerCase() : "";
  const source = /^[a-z0-9_-]{1,32}$/.test(rawSource) ? rawSource : "direct";

  await db.insert(visits).values({ visitorId, source, installed: body.installed === true });
  return new Response(null, { status: 204 });
};

export const config: Config = { path: "/api/visit" };
