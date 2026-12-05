import { AutoserviceApp } from "@/components/AutoserviceApp";
import { DEFAULT_SERVICES, DEFAULT_SETTINGS } from "@/lib/default-data";

export default function HomePage() {
  return (
    <AutoserviceApp
      settings={DEFAULT_SETTINGS}
      services={DEFAULT_SERVICES}
    />
  );
}
