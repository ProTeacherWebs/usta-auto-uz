# DESIGN — Визуальная система USTA AUTO (Dark Precision Automotive)

## 1. Эстетическое направление
Индустриальная сервисная мастерская и приборный диагностический стенд (Instrument Panel + Kinetic Typographic по `frontend-atlas`). Высокий контраст, точная моноширинная типографика цен в сумах, минимум визуального шума.

## 2. Цветовая палитра (4 core + 1 accent)
- `--bg-canvas`: `#0B0C0E` — глубокий графитовый фон (основной холст)
- `--bg-surface`: `#131519` — матовая приборная поверхность секций
- `--bg-elevated`: `#1A1D23` — приподнятые карточки и панели формы
- `--ink-primary`: `#F4F2EC` — тёплый белый (основной текст и заголовки)
- `--ink-secondary`: `#989DA8` — технический серый (описания и подписи)
- `--accent`: `#E84718` — сигнальный оранжевый (ключевые CTA, активная вкладка, акценты Remotion и виджета, проверенный контраст WCAG AA)

## 3. Типографика
- **Display**: `Unbounded` (кириллица + латиница) — заголовки секций, hero с построчным reveal, крупный wordmark в футере.
- **Body / UI**: `Golos Text` — основной текст, формы, админка, Mini App.
- **Mono**: `IBM Plex Mono` — цены в узбекских сумах (`280 000 сум`), номера телефонов (`+998 71 200 45 67`), коды систем OBD-II и длительность работ.

## 4. Анимация и интерактив (`frontend-atlas` + `remotion-best-practices`)
- **Smooth Scroll**: `Lenis` (`lerp: 0.1`), синхронизированный с единым `gsap.ticker`.
- **Hero**: `position: sticky` + зум фонового MP4-видео на скролле + доступный построчный reveal заголовка (`aria-label` на `<h1>`).
- **Remotion Showcase**: встроенный `@remotion/player` с 30fps-композицией (`useCurrentFrame`, `interpolate`, `spring`, `Sequence`) и интерактивным переключением сценариев расчёта сметы в UZS.
- **Stacked Section**: 4 поста цеха со sticky-перекрытием (`CLS = 0`).
- **WebGL Shader Backdrop**: фрагментный шейдер в секции цеха со статическим CSS fallback для слабых устройств (`hardwareConcurrency <= 4`) и `prefers-reduced-motion`.
- **Route Transitions**: плавный переход маршрутов в `src/app/template.tsx`.
