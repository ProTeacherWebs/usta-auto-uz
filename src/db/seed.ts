import { config } from "dotenv";
import { count } from "drizzle-orm";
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

  const [{ value: faqCount }] = await db
    .select({ value: count() })
    .from(faqEntries);

  if (faqCount === 0) {
    await db.insert(faqEntries).values(
      DEFAULT_FAQ.map((item) => ({
        question: item.question,
        normalizedQuestion: normalizeQuestion(item.question),
        answer: item.answer,
        source: item.source,
      }))
    );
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
