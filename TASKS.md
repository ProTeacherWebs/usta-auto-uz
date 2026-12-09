# TASKS — План реализации USTA AUTO

Порядок выполнения: сначала визуальная часть (Этап 1), затем инфраструктура БД, AI-логика, админ-панель, Telegram Mini App и финальное E2E-тестирование.

## Этап 1. Визуальная часть, документация и инициализация (Приоритет #1)
- [x] Создать Next.js проект в отдельной папке `autoservice`
- [x] Подключить локально скиллы `antislop-ui`, `antislop-copywriting`, `frontend-design` в `.agents/skills/`
- [x] Подготовить `PRD.md`, `SPEC.md`, `DESIGN.md`, `TASKS.md`
- [x] Настроить шрифты (`Unbounded`, `Golos Text`, `IBM Plex Mono`) и CSS-переменные в `globals.css`
- [x] Реализовать форматтеры цен в узбекских сумах (`сум`) и телефонов Узбекистана (`+998`)
- [x] Сверстать и анимировать (Motion + GSAP) публичный сайт: Header, Hero, Каталог услуг (UZS), Процесс работы (GSAP ScrollTrigger), Блок мастерской, Форму обратной связи, Footer
- [x] Сверстать фиксированный снизу справа виджет AI-ассистента
- [x] Прогнать `lint`, `tsc`, `build`
- [x] Проверить подключение к GitHub, инициализировать репозиторий и запушить Этап 1

## Этап 2. База данных Neon (через CLI) и API контента / заявок
- [x] Создать проект БД в Neon через `neon.cmd`
- [x] Настроить Drizzle ORM (`src/db/schema.ts`, `src/db/index.ts`, `drizzle.config.ts`)
- [x] Накатить схему (`drizzle-kit push`) и заполнить начальными данными (`src/db/seed.ts`)
- [x] Реализовать `GET /api/content` и `POST /api/feedback`
- [x] Подключить главную страницу и форму записи к реальной БД Neon
- [x] Прогнать `lint`, `tsc`, `build`, сделать коммит и push

## Этап 3. AI-ассистент (БД + Gemini 3.1 Flash Lite / Groq)
- [x] Установить `@google/genai` и реализовать `src/lib/ai-assistant.ts`
- [x] Реализовать поиск ответа в `faq_entries` с приоритетом базы знаний админки
- [x] При отсутствии ответа — запрос в Gemini 3.1 Flash Lite или Groq и автосохранение вопроса и ответа в `faq_entries` и `chat_messages`
- [x] Подключить виджет ассистента к `POST /api/assistant`
- [x] Прогнать `lint`, `tsc`, `build`, сделать коммит и push

## Этап 4. Админ-панель (`/admin`)
- [x] Реализовать авторизацию админа (`src/lib/admin-auth.ts`, `/api/admin/auth`)
- [x] Реализовать API для настроек сайта, услуг (UZS), базы знаний AI, сообщений чата (включая редактирование и удаление) и заявок
- [x] Сверстать интерфейс `/admin` с 4 рабочими разделами
- [x] Прогнать `lint`, `tsc`, `build`, сделать коммит и push

## Этап 5. Telegram Mini App (`/tg`) и интеграция с ботом
- [x] Реализовать отправку заявок обратной связи в Telegram-бота (`src/lib/telegram.ts`)
- [x] Реализовать webhook `/api/telegram/webhook` для команды `/start` с кнопкой Mini App
- [x] Сверстать мобильный интерфейс `/tg` с подключением Telegram WebApp SDK
- [x] Прогнать `lint`, `tsc`, `build`, сделать коммит и push

## Этап 6. E2E-тестирование (Playwright), финальная проверка и `CONTEXT_SNAPSHOT.md`
- [ ] Установить `@playwright/test` и настроить `playwright.config.ts`
- [ ] Написать E2E-тесты для сайта, формы обратной связи, AI-ассистента, админки (редактирование/удаление сообщений) и `/tg`
- [ ] Прогнать `lint`, `tsc`, `build` и `playwright test`
- [ ] Записать `CONTEXT_SNAPSHOT.md` (для безопасного `/compact`)
- [ ] Обновить `TASKS.md`, сделать финальный коммит и push в GitHub
