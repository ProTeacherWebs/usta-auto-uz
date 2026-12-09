# SPEC — Техническая спецификация USTA AUTO

## 1. Стек технологий
- **Фреймворк**: Next.js 16 (App Router, TypeScript, `src/`).
- **Стилизация**: Tailwind CSS v4 + CSS-токены в `src/app/globals.css`.
- **Анимации**: `motion/react` (UI-переходы, виджет ассистента, фильтры каталога) и `gsap` + `ScrollTrigger` (секция процесса обслуживания).
- **База данных**: Neon PostgreSQL + `drizzle-orm` + `@neondatabase/serverless`.
- **Валидация**: `zod`.
- **AI-провайдеры**:
  1. Primary: Google Gemini (`@google/genai`, `apiVersion: "v1"`, модель `gemini-3.1-flash-lite`, резервная `gemini-3.5-flash-lite`).
  2. Secondary: Groq API (`https://api.groq.com/openai/v1/chat/completions`, модель `qwen/qwen3.8-27b`).
- **Тестирование**: Playwright (`@playwright/test`).

## 2. Схема базы данных (Neon PostgreSQL)
1. `site_settings`
   - `key` (text, PK) — ключ настройки (`hero_title`, `hero_subtitle`, `address`, `phone_primary`, `phone_secondary`, `work_hours`, `workshop_title`, `workshop_description`, `telegram_handle`)
   - `value` (text)
   - `updated_at` (timestamp)
2. `services`
   - `id` (serial, PK)
   - `title` (text)
   - `category` (text)
   - `description` (text)
   - `price_uzs` (integer) — стоимость в узбекских сумах
   - `duration` (text)
   - `sort_order` (integer)
   - `is_active` (boolean)
   - `created_at` (timestamp)
3. `faq_entries`
   - `id` (serial, PK)
   - `question` (text)
   - `normalized_question` (text)
   - `answer` (text)
   - `source` (text: `'admin' | 'ai'`)
   - `created_at` (timestamp)
   - `updated_at` (timestamp)
4. `chat_messages`
   - `id` (serial, PK)
   - `session_id` (text)
   - `user_message` (text)
   - `assistant_reply` (text)
   - `reply_source` (text: `'db' | 'ai' | 'fallback'`)
   - `faq_entry_id` (integer, FK -> `faq_entries.id` on delete set null)
   - `created_at` (timestamp)
   - `updated_at` (timestamp)
5. `feedback_requests`
   - `id` (serial, PK)
   - `name` (text)
   - `phone` (text) — формат `+998 XX XXX XX XX`
   - `car_model` (text)
   - `service_name` (text)
   - `message` (text)
   - `source` (text: `'web' | 'telegram'`)
   - `telegram_user_id` (text, nullable)
   - `status` (text: `'new' | 'in_progress' | 'done'`)
   - `telegram_sent` (boolean)
   - `created_at` (timestamp)

## 3. Алгоритм AI-ассистента (`POST /api/assistant`)
1. Принять `{ message, sessionId }` (валидация Zod).
2. Нормализовать вопрос: нижний регистр, удаление пунктуации, схлопывание пробелов.
3. Поиск в `faq_entries`:
   - Точное совпадение по `normalized_question`.
   - Если не найдено — сравнение по значимым токенам (слова длиной >= 3, коэффициент пересечения >= 0.65).
4. Если запись найдена:
   - Записать диалог в `chat_messages` с `reply_source = 'db'` и `faq_entry_id`.
   - Вернуть `{ reply, source: 'db', faqEntryId, messageId }`.
5. Если запись не найдена:
   - Сформировать системный промпт с прайсом в UZS и контактами из БД.
   - Вызвать Gemini 3.1 Flash Lite (если есть `GEMINI_API_KEY`) или Groq (если есть `GROQ_API_KEY`).
   - При успешном ответе AI: создать новую запись в `faq_entries` с `source = 'ai'`, записать диалог в `chat_messages` с `reply_source = 'ai'`, вернуть `{ reply, source: 'ai', faqEntryId, messageId }`.
   - Если ключи не настроены или API недоступен: вернуть честный fallback-ответ с номером `+998` и записать в `chat_messages` с `reply_source = 'fallback'` (не засоряя `faq_entries`).

## 4. API Endpoints
- `GET /api/content` — публичные настройки и активные услуги.
- `POST /api/feedback` — создание заявки с сайта или Telegram Mini App + отправка в Telegram.
- `POST /api/assistant` — вопрос AI-ассистенту.
- `POST|GET|DELETE /api/admin/auth` — авторизация админки.
- `GET|PUT /api/admin/settings` — управление настройками сайта.
- `GET|POST /api/admin/services`, `PATCH|DELETE /api/admin/services/[id]` — управление услугами.
- `GET|POST /api/admin/faq`, `PATCH|DELETE /api/admin/faq/[id]` — управление базой знаний.
- `GET /api/admin/messages`, `PATCH|DELETE /api/admin/messages/[id]` — редактирование и удаление сообщений чата.
- `GET /api/admin/feedback`, `PATCH|DELETE /api/admin/feedback/[id]` — управление заявками.
- `POST /api/telegram/webhook` — обработчик входящих обновлений Telegram-бота.

## 5. Безопасность
- Cookie `usta_admin_session` подписывается HMAC-SHA256 с `ADMIN_SESSION_SECRET`, флаг `httpOnly`, `sameSite: 'lax'`.
- Секреты (`DATABASE_URL`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `TELEGRAM_BOT_TOKEN`, `ADMIN_PASSWORD`) используются строго на сервере и не попадают в клиентский бандл.
