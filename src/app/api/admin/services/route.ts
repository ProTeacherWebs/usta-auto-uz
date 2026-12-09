import { asc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { services } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";

const createServiceSchema = z.object({
  title: z.string().trim().min(2, "Укажите название услуги").max(160),
  category: z.string().trim().min(2, "Укажите категорию").max(60),
  description: z.string().trim().min(2, "Добавьте описание").max(500),
  priceUzs: z.coerce.number().int().min(0, "Цена не может быть отрицательной"),
  duration: z.string().trim().min(1, "Укажите длительность").max(60),
  sortOrder: z.coerce.number().int().optional().default(10),
  isActive: z.boolean().optional().default(true),
});

export async function GET() {
  await connection();
  const denied = await requireAdmin();
  if (denied) return denied;

  const db = getDb();
  const rows = await db
    .select()
    .from(services)
    .orderBy(asc(services.sortOrder), asc(services.id));

  return NextResponse.json(
    { items: rows },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  const parsed = createServiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Проверьте поля услуги" },
      { status: 400 }
    );
  }

  const db = getDb();
  const [created] = await db.insert(services).values(parsed.data).returning();
  return NextResponse.json({ item: created }, { status: 201 });
}
