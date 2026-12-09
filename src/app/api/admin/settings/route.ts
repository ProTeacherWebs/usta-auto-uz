import { NextResponse } from "next/server";
import { connection } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { siteSettings } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";
import { DEFAULT_SETTINGS, type SiteSettingsMap } from "@/lib/default-data";

const settingsSchema = z.object({
  brand_name: z.string().trim().min(1).max(120),
  hero_title: z.string().trim().min(1).max(200),
  hero_subtitle: z.string().trim().min(1).max(600),
  address: z.string().trim().min(1).max(300),
  landmark: z.string().trim().max(300),
  phone_primary: z.string().trim().min(5).max(40),
  phone_secondary: z.string().trim().max(40),
  work_hours: z.string().trim().min(1).max(160),
  workshop_title: z.string().trim().min(1).max(200),
  workshop_description: z.string().trim().min(1).max(800),
  telegram_handle: z.string().trim().max(100),
});

export async function GET() {
  await connection();
  const denied = await requireAdmin();
  if (denied) return denied;

  const db = getDb();
  const rows = await db.select().from(siteSettings);
  const result: SiteSettingsMap = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    if (row.key in result) {
      result[row.key as keyof SiteSettingsMap] = row.value;
    }
  }

  return NextResponse.json(
    { settings: result },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Проверьте поля настроек" },
      { status: 400 }
    );
  }

  const db = getDb();
  const now = new Date();
  for (const [key, value] of Object.entries(parsed.data)) {
    await db
      .insert(siteSettings)
      .values({ key, value, updatedAt: now })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value, updatedAt: now },
      });
  }

  return NextResponse.json({ settings: parsed.data });
}
