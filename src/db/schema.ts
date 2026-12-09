import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  priceUzs: integer("price_uzs").notNull(),
  duration: text("duration").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const faqEntries = pgTable("faq_entries", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  normalizedQuestion: text("normalized_question").notNull(),
  keywords: text("keywords").default("").notNull(),
  answer: text("answer").notNull(),
  source: text("source").default("admin").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  userMessage: text("user_message").notNull(),
  assistantReply: text("assistant_reply").notNull(),
  replySource: text("reply_source").default("db").notNull(),
  faqEntryId: integer("faq_entry_id").references(() => faqEntries.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const feedbackRequests = pgTable("feedback_requests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  carModel: text("car_model").default("").notNull(),
  serviceName: text("service_name").default("").notNull(),
  message: text("message").default("").notNull(),
  source: text("source").default("web").notNull(),
  telegramUserId: text("telegram_user_id"),
  status: text("status").default("new").notNull(),
  telegramSent: boolean("telegram_sent").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
