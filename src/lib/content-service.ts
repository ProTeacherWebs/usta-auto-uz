import { asc, eq } from "drizzle-orm";
import { getDb, hasDatabaseUrl } from "@/db";
import { services, siteSettings } from "@/db/schema";
import {
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  type ServiceItem,
  type SiteSettingsMap,
} from "./default-data";

export interface PublicContentPayload {
  settings: SiteSettingsMap;
  services: ServiceItem[];
  source: "neon" | "default";
}

export async function getPublicContent(): Promise<PublicContentPayload> {
  if (!hasDatabaseUrl()) {
    return {
      settings: DEFAULT_SETTINGS,
      services: DEFAULT_SERVICES,
      source: "default",
    };
  }

  try {
    const db = getDb();
    const [settingsRows, serviceRows] = await Promise.all([
      db.select().from(siteSettings),
      db
        .select()
        .from(services)
        .where(eq(services.isActive, true))
        .orderBy(asc(services.sortOrder), asc(services.id)),
    ]);

    const mergedSettings: SiteSettingsMap = { ...DEFAULT_SETTINGS };
    for (const row of settingsRows) {
      if (row.key in mergedSettings) {
        mergedSettings[row.key as keyof SiteSettingsMap] = row.value;
      }
    }

    const mappedServices: ServiceItem[] =
      serviceRows.length > 0
        ? serviceRows.map((row) => ({
            id: row.id,
            title: row.title,
            category: row.category,
            description: row.description,
            priceUzs: row.priceUzs,
            duration: row.duration,
            sortOrder: row.sortOrder,
            isActive: row.isActive,
          }))
        : DEFAULT_SERVICES;

    return {
      settings: mergedSettings,
      services: mappedServices,
      source: "neon",
    };
  } catch (error) {
    console.error("Failed to load public content from Neon:", error);
    return {
      settings: DEFAULT_SETTINGS,
      services: DEFAULT_SERVICES,
      source: "default",
    };
  }
}
