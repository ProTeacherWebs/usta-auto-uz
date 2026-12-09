# CONTEXT_SNAPSHOT — USTA AUTO (Автосервис в Ташкенте)

Файл-резюме ключевых решений, инфраструктуры и состояния проекта для безопасного использования `/compact`.

## 1. Репозиторий и окружение
- **Папка проекта**: `d:\Миша\19-30\salary\autoservice`
- **GitHub**: `https://github.com/ProTeacherWebs/usta-auto-uz.git` (ветка `main`)
- **Production URL (Vercel)**: `https://usta-auto-uz.vercel.app` (проект `teacherswebs-projects/usta-auto-uz`)
- **Стек**: Next.js 16.5 (App Router, `cacheComponents: true`), React 19, TypeScript, Tailwind CSS v4, Drizzle ORM, Neon Postgres, Motion, GSAP + ScrollTrigger, Lenis, Remotion Player, Playwright.
- **Локальные скиллы** (`.agents/skills/`): `antislop-ui`, `antislop-copywriting`, `frontend-design`, `frontend-atlas`, `remotion-best-practices`, `taste`.

## 2. База данных Neon (управляется через Neon CLI)
- **Neon Project Name**: `usta-auto-uz`
- **Neon Project ID**: `still-sky-31984328`
- **Org ID**: `org-odd-sky-64642269`
- **Region**: `aws-eu-central-1`
- **Таблицы** (`src/db/schema.ts`):
  1. `site_settings` — тексты сайта, адрес, телефоны `+998`, график работы
  2. `services` — услуги автосервиса с ценами в узбекских сумах (`price_uzs`)
  3. `faq_entries` — база знаний ассистента с полем `keywords` (теги) и приоритетом `source = 'admin'`
  4. `chat_messages` — история диалогов пользователей с AI-ассистентом (редактируется и удаляется в `/admin`)
  5. `feedback_requests` — заявки с сайта и из Telegram Mini App (с флагом `telegram_sent`)

## 3. AI-ассистент и Telegram-интеграция
- **Алгоритм** (`src/lib/ai-assistant.ts`, `POST /api/assistant`):
  1. Поиск готового ответа в `faq_entries` (точное совпадение, ключевые слова/теги `keywords`, подстрока, токенный скоринг; приоритет записям админки).
  2. При отсутствии ответа — вызов **Gemini 3.1 Flash Lite** (`apiVersion: "v1"`, модель `gemini-3.1-flash-lite`, резерв `gemini-3.5-flash-lite`) или **Groq** (`qwen/qwen3.8-27b`, резерв `openai/gpt-oss-120b`) с прайсом в сумах из БД.
  3. Ответ от AI автоматически записывается в `faq_entries` (`source: "ai"`) и `chat_messages`.
- **Telegram-бот**: `@myAuto1930Bot` (`src/lib/telegram.ts`, `POST /api/telegram/webhook`). Заявки из форм `/` и `/tg` сохраняются в `feedback_requests` и отправляются в Telegram-бот.

## 4. Ключевые маршруты и файлы
- `/` — `src/app/page.tsx`, `src/components/AutoserviceApp.tsx` (Hero с оптимизированным 720p видео `public/videos/hero-autoservice.mp4`, Remotion-стенд `src/remotion/DiagnosticShowcase.tsx`, каталог услуг в UZS, stacked-карточки постов, процесс на GSAP, цех с WebGL `ShaderBackdrop`, форма записи `+998`, фиксированный `AssistantWidget`).
- `/admin` — `src/app/admin/page.tsx`, `src/components/admin/AdminDashboard.tsx` (вход по cookie `usta_admin_session`, редактирование контента/услуг, база знаний с тегами, редактирование/удаление сообщений чата, управление заявками).
- `/tg` — `src/app/tg/page.tsx`, `src/components/tg/TelegramMiniApp.tsx` (Telegram Mini App: Прайс UZS, Запись `+998`, AI-мастер).

## 5. Переменные окружения (`.env.local`, шаблон в `.env.example`)
- `DATABASE_URL` (Neon Postgres)
- `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`
- `GEMINI_API_KEY`, `GROQ_API_KEY`
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `NEXT_PUBLIC_APP_URL`

## 6. Проверки (финальный прогон)
- `npm.cmd run lint` — пройдено без ошибок
- `npx.cmd tsc --noEmit` — пройдено без ошибок
- `npm.cmd run build` — production-сборка успешна
- `npx.cmd playwright test` — 6 из 6 E2E-тестов пройдено (`e2e/autoservice.spec.ts`)
