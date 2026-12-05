import type { Metadata } from "next";
import { Golos_Text, IBM_Plex_Mono, Unbounded } from "next/font/google";
import "./globals.css";

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["cyrillic", "latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const golosText = Golos_Text({
  variable: "--font-golos",
  subsets: ["cyrillic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["cyrillic", "latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "USTA AUTO — Автосервис в Ташкенте | Честная смета в сумах",
  description:
    "Техническое обслуживание, диагностика, ремонт ходовой и двигателя в Ташкенте. Прозрачный прайс в узбекских сумах, онлайн-запись и AI-консультант.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      className={`${unbounded.variable} ${golosText.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--bg-canvas)] text-[var(--ink-primary)] selection:bg-[var(--accent)] selection:text-white">
        {children}
      </body>
    </html>
  );
}
