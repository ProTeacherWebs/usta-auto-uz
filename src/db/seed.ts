import { config } from "dotenv";
import { count, eq } from "drizzle-orm";
import {
  DEFAULT_FAQ,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
} from "../lib/default-data";
import { normalizeQuestion } from "../lib/format";
import { getDb } from "./index";
import { faqEntries, services, siteSettings } from "./schema";

config({ path: ".env.local" });

async function seed() {
  const db = getDb();

  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await db
      .insert(siteSettings)
      .values({ key, value })
      .onConflictDoNothing({ target: siteSettings.key });
  }

  const [{ value: serviceCount }] = await db
    .select({ value: count() })
    .from(services);

  if (serviceCount === 0) {
    await db.insert(services).values(
      DEFAULT_SERVICES.map((item) => ({
        title: item.title,
        category: item.category,
        description: item.description,
        priceUzs: item.priceUzs,
        duration: item.duration,
        sortOrder: item.sortOrder,
        isActive: item.isActive,
      }))
    );
  }

  const existingFaqs = await db.select().from(faqEntries);
  const byNormalized = new Map(
    existingFaqs.map((row) => [row.normalizedQuestion, row])
  );

  for (const item of DEFAULT_FAQ) {
    const normalized = normalizeQuestion(item.question);
    const existing = byNormalized.get(normalized);
    if (!existing) {
      await db.insert(faqEntries).values({
        question: item.question,
        normalizedQuestion: normalized,
        keywords: item.keywords,
        answer: item.answer,
        source: item.source,
      });
    } else if (!existing.keywords) {
      await db
        .update(faqEntries)
        .set({ keywords: item.keywords, updatedAt: new Date() })
        .where(eq(faqEntries.id, existing.id));
    }
  }

  const [finalSettings, finalServices, finalFaq] = await Promise.all([
    db.select({ value: count() }).from(siteSettings),
    db.select({ value: count() }).from(services),
    db.select({ value: count() }).from(faqEntries),
  ]);

  console.log("Seed completed:", {
    siteSettings: finalSettings[0]?.value ?? 0,
    services: finalServices[0]?.value ?? 0,
    faqEntries: finalFaq[0]?.value ?? 0,
  });
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
