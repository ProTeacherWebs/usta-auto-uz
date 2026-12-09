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
  const words = normalized.split(" ").filter((word) => word.length >= 2);
  const meaningful = words.filter((word) => !STOP_WORDS.has(word));
  return meaningful.length > 0 ? meaningful : words;
}

function parseKeywords(raw: string): string[] {
  return raw
    .split(/[,;|\n]+/)
    .map((part) => normalizeQuestion(part))
    .filter(Boolean);
}

function containsWholePhrase(haystack: string, phrase: string): boolean {
  if (!phrase) return false;
  const paddedHaystack = ` ${haystack} `;
  const paddedPhrase = ` ${phrase} `;
  if (paddedHaystack.includes(paddedPhrase)) {
    return true;
  }

  // Для одиночных длинных слов допускаем совпадение по основе (без окончания)
  if (!phrase.includes(" ") && phrase.length >= 5) {
    const stem = phrase.slice(0, -1);
    const words = haystack.split(" ");
    return words.some((w) => w.length >= 4 && w.startsWith(stem));
  }
  return false;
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

  // 1. Точное совпадение вопроса или точное совпадение с одним из тегов/ключевых слов
  for (const item of sorted) {
    const tags = parseKeywords(item.keywords);
    if (item.normalizedQuestion === normalized || tags.includes(normalized)) {
      return {
        id: item.id,
        question: item.question,
        answer: item.answer,
        source: item.source,
      };
    }
  }

  // 2. Поиск по ключевым словам / тегам внутри фразы пользователя
  let bestTagMatch: FaqMatch | null = null;
  let bestTagScore = 0;

  for (const item of sorted) {
    const tags = parseKeywords(item.keywords);
    if (tags.length === 0) continue;

    let score = 0;
    for (const tag of tags) {
      if (containsWholePhrase(normalized, tag)) {
        // Более длинные/многословные теги дают больший вес
        score += tag.includes(" ") ? 2.2 : 1.0 + Math.min(tag.length, 10) * 0.05;
      }
    }

    if (score > bestTagScore) {
      bestTagScore = score;
      bestTagMatch = {
        id: item.id,
        question: item.question,
        answer: item.answer,
        source: item.source,
      };
    }
  }

  if (bestTagMatch && bestTagScore >= 1.0) {
    return bestTagMatch;
  }

  // 3. Подстрочное совпадение вопроса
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

  // 4. Поиск по ключевым токенам (вопрос + теги)
  const queryTokens = extractTokens(normalized);
  let bestMatch: FaqMatch | null = null;
  let bestScore = 0;

  for (const item of sorted) {
    const combinedEntryText = `${item.normalizedQuestion} ${parseKeywords(item.keywords).join(" ")}`;
    const entryTokens = extractTokens(combinedEntryText);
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

  if (bestMatch && bestScore >= 0.58) {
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
  const ai = new GoogleGenAI({ apiKey, apiVersion: "v1" });
  const models = ["gemini-3.1-flash-lite", "gemini-3.5-flash-lite"];

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: question,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.3,
          maxOutputTokens: 500,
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
  const models = ["qwen/qwen3.8-27b", "openai/gpt-oss-120b"];
  for (const model of models) {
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
            model,
            temperature: 0.3,
            max_tokens: 500,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: question },
            ],
          }),
        }
      );

      if (!response.ok) {
        console.warn(`Groq API error (${model}):`, response.status);
        continue;
      }

      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = data.choices?.[0]?.message?.content?.trim();
      if (text) return text;
    } catch (error) {
      console.warn(`Groq request failed (${model}):`, error);
    }
  }
  return null;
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
