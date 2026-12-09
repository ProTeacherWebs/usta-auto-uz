"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LogOut, RefreshCw } from "lucide-react";
import {
  DEFAULT_SETTINGS,
  type ServiceItem,
  type SiteSettingsMap,
} from "@/lib/default-data";
import { ContentTab } from "./ContentTab";
import { FaqTab, type AdminFaqItem } from "./FaqTab";
import { MessagesTab, type AdminChatMessageItem } from "./MessagesTab";
import { FeedbackTab, type AdminFeedbackItem } from "./FeedbackTab";

type TabId = "content" | "faq" | "messages" | "feedback";

export function AdminDashboard() {
  const [authState, setAuthState] = useState<"checking" | "guest" | "authed">(
    "checking"
  );
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<TabId>("content");
  const [loadingData, setLoadingData] = useState(false);
  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const [settings, setSettings] = useState<SiteSettingsMap>(DEFAULT_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [faqItems, setFaqItems] = useState<AdminFaqItem[]>([]);
  const [messages, setMessages] = useState<AdminChatMessageItem[]>([]);
  const [feedbackItems, setFeedbackItems] = useState<AdminFeedbackItem[]>([]);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    setErrorText(null);
    try {
      const [settingsRes, servicesRes, faqRes, messagesRes, feedbackRes] =
        await Promise.all([
          fetch("/api/admin/settings", { cache: "no-store" }),
          fetch("/api/admin/services", { cache: "no-store" }),
          fetch("/api/admin/faq", { cache: "no-store" }),
          fetch("/api/admin/messages", { cache: "no-store" }),
          fetch("/api/admin/feedback", { cache: "no-store" }),
        ]);

      if (
        settingsRes.status === 401 ||
        servicesRes.status === 401 ||
        faqRes.status === 401
      ) {
        setAuthState("guest");
        return;
      }

      const [settingsData, servicesData, faqData, messagesData, feedbackData] =
        (await Promise.all([
          settingsRes.json(),
          servicesRes.json(),
          faqRes.json(),
          messagesRes.json(),
          feedbackRes.json(),
        ])) as [
          { settings?: SiteSettingsMap },
          { items?: ServiceItem[] },
          { items?: AdminFaqItem[] },
          { items?: AdminChatMessageItem[] },
          { items?: AdminFeedbackItem[] },
        ];

      if (settingsData.settings) setSettings(settingsData.settings);
      setServices(servicesData.items ?? []);
      setFaqItems(faqData.items ?? []);
      setMessages(messagesData.items ?? []);
      setFeedbackItems(feedbackData.items ?? []);
    } catch {
      setErrorText("Не удалось загрузить данные админ-панели.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch("/api/admin/auth", { cache: "no-store" });
        const data = (await res.json()) as { authenticated?: boolean };
        if (!active) return;
        if (data.authenticated) {
          setAuthState("authed");
          await loadAll();
        } else {
          setAuthState("guest");
        }
      } catch {
        if (active) setAuthState("guest");
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [loadAll]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        error?: string;
      };
      if (!res.ok || !data.authenticated) {
        setAuthError(data.error || "Неверный пароль");
        return;
      }
      setPassword("");
      setAuthState("authed");
      await loadAll();
    } catch {
      setAuthError("Ошибка сети при входе");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthState("guest");
  }

  if (authState === "checking") {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--ink-secondary)]">
          Проверка сессии администратора...
        </div>
      </main>
    );
  }

  if (authState === "guest") {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
        <form
          onSubmit={handleLogin}
          className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-2xl"
        >
          <h1 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
            Админ-панель USTA AUTO
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            Введите пароль администратора из файла окружения для управления контентом, базой знаний AI и заявками.
          </p>

          <div className="mt-5">
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-[var(--ink-primary)]"
            >
              Пароль
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
            />
          </div>

          {authError && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-500/40 bg-red-950/50 px-3.5 py-2 text-sm text-red-200"
            >
              {authError}
            </div>
          )}

          <div className="mt-5 flex items-center justify-between gap-3">
            <Link
              href="/"
              className="text-sm text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              На сайт
            </Link>
            <button
              type="submit"
              disabled={loggingIn}
              className="rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {loggingIn ? "Вход..." : "Войти"}
            </button>
          </div>
        </form>
      </main>
    );
  }

  const tabs: Array<{ id: TabId; label: string; count: number }> = [
    { id: "content", label: "Контент и прайс", count: services.length },
    { id: "faq", label: "База знаний AI", count: faqItems.length },
    { id: "messages", label: "Сообщения чата", count: messages.length },
    { id: "feedback", label: "Заявки", count: feedbackItems.length },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[#090A0D]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-4">
            <h1 className="font-display text-lg font-bold">
              USTA AUTO · Админка
            </h1>
            <Link
              href="/"
              className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              На сайт
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadAll()}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--ink-primary)] hover:border-[var(--accent)]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>Обновить</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Выйти</span>
            </button>
          </div>
        </div>

        <nav
          aria-label="Разделы админ-панели"
          className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setNoticeText(null);
                  setErrorText(null);
                }}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[var(--accent)] text-white"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono opacity-80">{tab.count}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {noticeText && (
          <div
            role="status"
            className="mb-6 rounded-lg border border-emerald-500/40 bg-emerald-950/50 px-4 py-3 text-sm text-emerald-200"
          >
            {noticeText}
          </div>
        )}
        {errorText && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-500/40 bg-red-950/50 px-4 py-3 text-sm text-red-200"
          >
            {errorText}
          </div>
        )}

        {activeTab === "content" && (
          <ContentTab
            key={settings.hero_title + settings.phone_primary}
            settings={settings}
            services={services}
            onRefresh={loadAll}
            onNotice={(msg) => {
              setErrorText(null);
              setNoticeText(msg);
            }}
            onError={(msg) => {
              setNoticeText(null);
              setErrorText(msg);
            }}
          />
        )}

        {activeTab === "faq" && (
          <FaqTab
            items={faqItems}
            onRefresh={loadAll}
            onNotice={(msg) => {
              setErrorText(null);
              setNoticeText(msg);
            }}
            onError={(msg) => {
              setNoticeText(null);
              setErrorText(msg);
            }}
          />
        )}

        {activeTab === "messages" && (
          <MessagesTab
            items={messages}
            onRefresh={loadAll}
            onNotice={(msg) => {
              setErrorText(null);
              setNoticeText(msg);
            }}
            onError={(msg) => {
              setNoticeText(null);
              setErrorText(msg);
            }}
          />
        )}

        {activeTab === "feedback" && (
          <FeedbackTab
            items={feedbackItems}
            onRefresh={loadAll}
            onNotice={(msg) => {
              setErrorText(null);
              setNoticeText(msg);
            }}
            onError={(msg) => {
              setNoticeText(null);
              setErrorText(msg);
            }}
          />
        )}
      </main>
    </div>
  );
}
