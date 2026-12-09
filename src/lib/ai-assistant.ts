import { GoogleGenAI } from "@google/genai";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { faqEntries } from "@/db/schema";
import type { ServiceItem, SiteSettingsMap } from "./default-data";
import { formatUzs, normalizeQuestion } from "./format";

export interface FaqMatch {
  id: number;
  question: string;
  answer: string;
  source: string;
}

export interface LlmAnswerResult {
  reply: string | null;
  provider: "gemini" | "groq" | "none";
}

const STOP_WORDS = new Set([
  "что",
  "как",
  "где",
  "это",
  "для",
  "вас",
  "ваш",
  "есть",
  "или",
  "можно",
  "сколько",
  "стоит",
  "цена",
  "какой",
  "какая",
  "какие",
  "подскажите",
  "скажите",
  "пожалуйста",
]);

function extractTokens(normalized: string): string[] {
  const words = normalized.split(" ").filter((word) => word.length >= 3);
  const meaningful = words.filter((word) => !STOP_WORDS.has(word));
  return meaningful.length > 0 ? meaningful : words;
}

function tokenMatchScore(queryTokens: string[], entryTokens: string[]): number {
  if (queryTokens.length === 0 || entryTokens.length === 0) return 0;

  const entrySet = new Set(entryTokens);
  let matches = 0;
  for (const token of queryTokens) {
    if (entrySet.has(token)) {
      matches += 1;
      continue;
    }
    const prefixMatch = entryTokens.some(
      (candidate) =>
        (candidate.length >= 4 && token.startsWith(candidate.slice(0, -1))) ||
        (token.length >= 4 && candidate.startsWith(token.slice(0, -1)))
    );
    if (prefixMatch) {
      matches += 0.85;
    }
  }

  const minLen = Math.min(queryTokens.length, entryTokens.length);
  const overlap = matches / minLen;
  const unionSize = new Set([...queryTokens, ...entryTokens]).size;
  const jaccard = matches / unionSize;

  return overlap * 0.7 + jaccard * 0.3;
}

export async function findMatchingFaq(
  rawQuestion: string
): Promise<FaqMatch | null> {
  const normalized = normalizeQuestion(rawQuestion);
  if (!normalized) return null;

  const db = getDb();
  const entries = await db
    .select()
    .from(faqEntries)
    .orderBy(desc(faqEntries.updatedAt), desc(faqEntries.id));

  // Приоритет ручным ответам админки перед сохранёнными от AI
  const sorted = [...entries].sort((a, b) => {
    if (a.source === "admin" && b.source !== "admin") return -1;
    if (a.source !== "admin" && b.source === "admin") return 1;
    return 0;
  });

  // 1. Точное совпадение
  const exact = sorted.find((item) => item.normalizedQuestion === normalized);
  if (exact) {
    return {
      id: exact.id,
      question: exact.question,
      answer: exact.answer,
      source: exact.source,
    };
  }

  // 2. Подстрочное совпадение (только для осмысленно длинных фраз)
  if (normalized.length >= 10) {
    const substringMatch = sorted.find(
      (item) =>
        item.normalizedQuestion.length >= 10 &&
        (normalized.includes(item.normalizedQuestion) ||
          item.normalizedQuestion.includes(normalized))
    );
    if (substringMatch) {
      return {
        id: substringMatch.id,
        question: substringMatch.question,
        answer: substringMatch.answer,
        source: substringMatch.source,
      };
    }
  }

  // 3. Поиск по ключевым токенам
  const queryTokens = extractTokens(normalized);
  let bestMatch: FaqMatch | null = null;
  let bestScore = 0;

  for (const item of sorted) {
    const entryTokens = extractTokens(item.normalizedQuestion);
    const score = tokenMatchScore(queryTokens, entryTokens);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = {
        id: item.id,
        question: item.question,
        answer: item.answer,
        source: item.source,
      };
    }
  }

  if (bestMatch && bestScore >= 0.62) {
    return bestMatch;
  }

  return null;
}

function buildSystemPrompt(
  settings: SiteSettingsMap,
  services: ServiceItem[]
): string {
  const priceList = services
    .map(
      (s) =>
        `- ${s.title} (${s.category}): ${formatUzs(s.priceUzs)}, время ~${s.duration}. ${s.description}`
    )
    .join("\n");

  return [
    `Ты — опытный мастер-консультант автосервиса "${settings.brand_name}" в Ташкенте (Узбекистан).`,
    `Адрес: ${settings.address} (${settings.landmark}).`,
    `График работы: ${settings.work_hours}.`,
    `Телефоны приёмки: ${settings.phone_primary}, ${settings.phone_secondary}.`,
    "",
    "Актуальный прайс-лист (цены указаны в узбекских сумах):",
    priceList,
    "",
    "Правила ответа:",
    "1. Отвечай строго на русском языке, кратко и по делу (2-4 предложения).",
    "2. Все цены называй исключительно в узбекских сумах (UZS / сум).",
    "3. Номера телефонов указывай в узбекистанском формате +998.",
    "4. Не придумывай несуществующие услуги, акции и точные диагнозы без осмотра.",
    "5. Если точной услуги нет в прайсе — предложи заехать на осмотр или оставить заявку на сайте.",
  ].join("\n");
}

async function askGemini(
  systemPrompt: string,
  question: string,
  apiKey: string
): Promise<string | null> {
  const ai = new GoogleGenAI({ apiKey });
  const models = ["gemini-3.1-flash-lite-preview", "gemini-2.5-flash-lite"];

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: question,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.3,
          maxOutputTokens: 350,
        },
      });
      const text = response.text?.trim();
      if (text) return text;
    } catch (error) {
      console.warn(`Gemini model ${model} failed:`, error);
    }
  }

  return null;
}

async function askGroq(
  systemPrompt: string,
  question: string,
  apiKey: string
): Promise<string | null> {
  try {
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          temperature: 0.3,
          max_tokens: 350,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: question },
          ],
        }),
      }
    );

    if (!response.ok) {
      console.warn("Groq API error:", response.status);
      return null;
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return data.choices?.[0]?.message?.content?.trim() || null;
  } catch (error) {
    console.warn("Groq request failed:", error);
    return null;
  }
}

export async function askLlmProvider(
  question: string,
  context: { settings: SiteSettingsMap; services: ServiceItem[] }
): Promise<LlmAnswerResult> {
  const systemPrompt = buildSystemPrompt(context.settings, context.services);

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    const reply = await askGemini(systemPrompt, question, geminiKey);
    if (reply) {
      return { reply, provider: "gemini" };
    }
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    const reply = await askGroq(systemPrompt, question, groqKey);
    if (reply) {
      return { reply, provider: "groq" };
    }
  }

  return { reply: null, provider: "none" };
}
