import { Suspense } from "react";
import { connection } from "next/server";
import { TelegramMiniApp } from "@/components/tg/TelegramMiniApp";
import { getPublicContent } from "@/lib/content-service";
import { DEFAULT_SERVICES, DEFAULT_SETTINGS } from "@/lib/default-data";

async function LiveTelegramMiniApp() {
  await connection();
  const { settings, services } = await getPublicContent();
  return <TelegramMiniApp settings={settings} services={services} />;
}

export default function TelegramPage() {
  return (
    <Suspense
      fallback={
        <TelegramMiniApp
          settings={DEFAULT_SETTINGS}
          services={DEFAULT_SERVICES}
        />
      }
    >
      <LiveTelegramMiniApp />
    </Suspense>
  );
}
