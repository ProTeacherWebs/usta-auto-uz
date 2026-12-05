"use client";

import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { formatUzs } from "@/lib/format";

export type DiagnosticLineItem = {
  label: string;
  priceUzs: number;
};

export type DiagnosticPresetProps = {
  carName: string;
  scenarioTitle: string;
  serviceTarget: string;
  items: DiagnosticLineItem[];
  totalUzs: number;
  durationLabel: string;
};

const NODES = [
  { code: "ECU-01", name: "Двигатель и впрыск", status: "Норма / коррекция" },
  { code: "TCU-02", name: "Трансмиссия / АКПП", status: "Давление в допуске" },
  { code: "CHS-03", name: "Ходовая и 3D-геометрия", status: "Требует внимания" },
  { code: "BRK-04", name: "Тормозной контур", status: "Проверка износа" },
];

export function DiagnosticShowcase({
  carName,
  scenarioTitle,
  items,
  totalUzs,
  durationLabel,
}: DiagnosticPresetProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerOpacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const scanProgress = interpolate(frame, [10, 82], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const scanBeamX = interpolate(frame, [10, 82], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const animatedTotal = Math.round(
    interpolate(frame, [95, 160], [0, totalUzs], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const stampSpring = spring({
    frame: Math.max(0, frame - 172),
    fps,
    config: { damping: 16, stiffness: 140 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#090A0D",
        color: "#F5F7FA",
        fontFamily: "var(--font-golos), system-ui, sans-serif",
        padding: 48,
        justifyContent: "space-between",
      }}
    >
      {/* Верхняя приборная панель */}
      <div
        style={{
          opacity: headerOpacity,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(245, 247, 250, 0.14)",
          paddingBottom: 20,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: "var(--font-plex-mono), monospace",
              fontSize: 15,
              color: "#60A5FA",
              letterSpacing: "0.06em",
            }}
          >
            USTA AUTO // ДИАГНОСТИЧЕСКИЙ СТЕНД OBD-II
          </div>
          <div
            style={{
              fontFamily: "var(--font-unbounded), sans-serif",
              fontSize: 32,
              fontWeight: 700,
              marginTop: 6,
            }}
          >
            {carName} — {scenarioTitle}
          </div>
        </div>

        <div
          style={{
            textAlign: "right",
            fontFamily: "var(--font-plex-mono), monospace",
            fontSize: 16,
            color: "#8E96A4",
          }}
        >
          <div>ВРЕМЯ В БОКСЕ: {durationLabel}</div>
          <div style={{ color: "#F5F7FA", marginTop: 4 }}>
            СКАН: {Math.round(scanProgress)}%
          </div>
        </div>
      </div>

      {/* Сцена 1: Сканирование 4 систем (0-90) */}
      <Sequence from={0} durationInFrames={92} layout="none">
        <div style={{ marginTop: 28, flex: 1 }}>
          <div
            style={{
              position: "relative",
              height: 6,
              backgroundColor: "#181C24",
              borderRadius: 999,
              overflow: "hidden",
              marginBottom: 28,
            }}
          >
            <div
              style={{
                width: `${scanBeamX}%`,
                height: "100%",
                backgroundColor: "#2563EB",
              }}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 20,
            }}
          >
            {NODES.map((node, idx) => {
              const cardEnter = spring({
                frame: Math.max(0, frame - idx * 10),
                fps,
                config: { damping: 18, stiffness: 120 },
              });
              return (
                <div
                  key={node.code}
                  style={{
                    transform: `translateY(${(1 - cardEnter) * 20}px)`,
                    opacity: cardEnter,
                    backgroundColor: "#111318",
                    border: "1px solid rgba(245, 247, 250, 0.14)",
                    borderRadius: 12,
                    padding: 24,
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-plex-mono), monospace",
                      fontSize: 14,
                      color: "#60A5FA",
                    }}
                  >
                    {node.code}
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 600, marginTop: 8 }}>
                    {node.name}
                  </div>
                  <div style={{ fontSize: 16, color: "#8E96A4", marginTop: 6 }}>
                    {node.status}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Sequence>

      {/* Сцена 2 и 3: Смета в узбекских сумах + подтверждение (90-240) */}
      <Sequence from={88} durationInFrames={152} layout="none">
        <div
          style={{
            marginTop: 24,
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              backgroundColor: "#111318",
              border: "1px solid rgba(245, 247, 250, 0.14)",
              borderRadius: 12,
              padding: 28,
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-plex-mono), monospace",
                fontSize: 14,
                color: "#8E96A4",
                marginBottom: 16,
              }}
            >
              ЗАКАЗ-НАРЯД И ТОЧНАЯ СМЕТА (UZS)
            </div>

            {items.map((item, idx) => {
              const rowProgress = interpolate(
                frame,
                [92 + idx * 12, 110 + idx * 12],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              return (
                <div
                  key={item.label}
                  style={{
                    opacity: rowProgress,
                    transform: `translateX(${(1 - rowProgress) * -18}px)`,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "14px 0",
                    borderBottom: "1px solid rgba(245, 247, 250, 0.1)",
                    fontSize: 22,
                  }}
                >
                  <span>{item.label}</span>
                  <span
                    style={{
                      fontFamily: "var(--font-plex-mono), monospace",
                      fontWeight: 600,
                    }}
                  >
                    {formatUzs(item.priceUzs)}
                  </span>
                </div>
              );
            })}

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                paddingTop: 20,
              }}
            >
              <span style={{ fontSize: 24, fontWeight: 700 }}>
                Итого к согласованию
              </span>
              <span
                style={{
                  fontFamily: "var(--font-plex-mono), monospace",
                  fontSize: 34,
                  fontWeight: 700,
                  color: "#60A5FA",
                }}
              >
                {formatUzs(animatedTotal)}
              </span>
            </div>
          </div>

          {frame >= 170 && (
            <div
              style={{
                transform: `scale(${0.92 + stampSpring * 0.08})`,
                opacity: stampSpring,
                marginTop: 18,
                backgroundColor: "#2563EB",
                color: "#FFFFFF",
                borderRadius: 10,
                padding: "16px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: 20,
                fontWeight: 600,
              }}
            >
              <span>Смета зафиксирована до начала ремонта</span>
              <span style={{ fontFamily: "var(--font-plex-mono), monospace" }}>
                ГАРАНТИЯ 6 МЕСЯЦЕВ
              </span>
            </div>
          )}
        </div>
      </Sequence>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontFamily: "var(--font-plex-mono), monospace",
          fontSize: 14,
          color: "#8E96A4",
          borderTop: "1px solid rgba(245, 247, 250, 0.12)",
          paddingTop: 14,
        }}
      >
        <span>г. Ташкент, ул. Темура Малика, 146</span>
        <span>+998 71 200 45 67</span>
      </div>
    </AbsoluteFill>
  );
}
