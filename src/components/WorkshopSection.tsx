import { CheckCircle2, MapPin, Phone, ShieldCheck } from "lucide-react";
import type { SiteSettingsMap } from "@/lib/default-data";
import { ShaderBackdrop } from "./ShaderBackdrop";

interface WorkshopSectionProps {
  settings: SiteSettingsMap;
}

const EQUIPMENT_LIST = [
  "4 гидравлических подъёмника грузоподъёмностью 4 тонны",
  "Стенд развал-схождения 3D с базой геометрии до 2026 года",
  "Диагностические сканеры для Chevrolet, Kia, Hyundai, BYD и Toyota",
  "Автоматическая установка для заправки и вакуумирования кондиционеров",
];

export function WorkshopSection({ settings }: WorkshopSectionProps) {
  return (
    <section
      id="workshop"
      className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[#0B0C0E] py-14 text-white sm:py-20"
    >
      <ShaderBackdrop />

      <div className="relative z-10 mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <h2 className="font-display text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
            {settings.workshop_title}
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-neutral-300 sm:text-base">
            {settings.workshop_description}
          </p>

          <ul className="mt-8 space-y-3.5">
            {EQUIPMENT_LIST.map((line) => (
              <li key={line} className="flex items-start gap-3 text-sm text-neutral-200">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[var(--border-strong)] bg-[#131519]/90 p-6 backdrop-blur-sm lg:col-span-5">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
            <ShieldCheck className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <span>Контакты и заезд</span>
          </div>

          <dl className="mt-5 space-y-4 border-t border-[var(--border-subtle)] pt-5 text-sm">
            <div>
              <dt className="text-xs text-[var(--ink-secondary)]">Адрес</dt>
              <dd className="mt-1 flex items-start gap-2 text-neutral-100">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <span>
                  {settings.address}
                  <span className="mt-0.5 block text-xs text-[var(--ink-secondary)]">
                    {settings.landmark}
                  </span>
                </span>
              </dd>
            </div>

            <div>
              <dt className="text-xs text-[var(--ink-secondary)]">Телефоны приёмки</dt>
              <dd className="mt-1 space-y-1 font-mono text-sm">
                <a
                  href={`tel:${settings.phone_primary.replace(/[^\d+]/g, "")}`}
                  className="flex items-center gap-2 text-white hover:text-[var(--accent)]"
                >
                  <Phone className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  {settings.phone_primary}
                </a>
                <a
                  href={`tel:${settings.phone_secondary.replace(/[^\d+]/g, "")}`}
                  className="flex items-center gap-2 text-neutral-300 hover:text-[var(--accent)]"
                >
                  <Phone className="h-3.5 w-3.5 text-neutral-500" aria-hidden="true" />
                  {settings.phone_secondary}
                </a>
              </dd>
            </div>

            <div>
              <dt className="text-xs text-[var(--ink-secondary)]">Режим работы</dt>
              <dd className="mt-1 font-mono text-xs text-neutral-200 sm:text-sm">
                {settings.work_hours}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
