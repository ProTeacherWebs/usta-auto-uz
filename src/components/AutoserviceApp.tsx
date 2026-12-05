"use client";

import { useState } from "react";
import { MotionConfig } from "motion/react";
import type { ServiceItem, SiteSettingsMap } from "@/lib/default-data";
import { Header } from "./Header";
import { HeroSection } from "./HeroSection";
import { ServicesCatalog } from "./ServicesCatalog";
import { ProcessSection } from "./ProcessSection";
import { WorkshopSection } from "./WorkshopSection";
import { BookingSection } from "./BookingSection";
import { Footer } from "./Footer";
import { AssistantWidget } from "./AssistantWidget";

interface AutoserviceAppProps {
  settings: SiteSettingsMap;
  services: ServiceItem[];
}

export function AutoserviceApp({ settings, services }: AutoserviceAppProps) {
  const [selectedService, setSelectedService] = useState("");

  function handleSelectService(title: string) {
    setSelectedService(title);
    const bookingEl = document.getElementById("booking");
    bookingEl?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col">
        <Header settings={settings} />
        <main className="flex-1">
          <HeroSection
            settings={settings}
            featuredServices={services}
            onSelectService={handleSelectService}
          />
          <ServicesCatalog
            services={services}
            onSelectService={handleSelectService}
          />
          <ProcessSection />
          <WorkshopSection settings={settings} />
          <BookingSection
            services={services}
            selectedService={selectedService}
            onServiceChange={setSelectedService}
          />
        </main>
        <Footer settings={settings} />
        <AssistantWidget />
      </div>
    </MotionConfig>
  );
}
