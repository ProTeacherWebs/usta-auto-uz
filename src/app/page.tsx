import { Suspense } from "react";
import { connection } from "next/server";
import { AutoserviceApp } from "@/components/AutoserviceApp";
import { getPublicContent } from "@/lib/content-service";
import { DEFAULT_SERVICES, DEFAULT_SETTINGS } from "@/lib/default-data";

async function LiveAutoservice() {
  await connection();
  const { settings, services } = await getPublicContent();
  return <AutoserviceApp settings={settings} services={services} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <AutoserviceApp
          settings={DEFAULT_SETTINGS}
          services={DEFAULT_SERVICES}
        />
      }
    >
      <LiveAutoservice />
    </Suspense>
  );
}
