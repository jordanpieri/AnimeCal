import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  googleAccessToken: text("google_access_token"),
  googleRefreshToken: text("google_refresh_token"),
  preferredLanguage: text("preferred_language").notNull().default("sub"), // "sub", "dub", "both"
  autoAddEpisodes: boolean("auto_add_episodes").notNull().default(true),
  pushNotifications: boolean("push_notifications").notNull().default(false),
  reminderTime: integer("reminder_time").notNull().default(15), // minutes before episode
  calendarId: text("calendar_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const episodes = pgTable("episodes", {
  id: serial("id").primaryKey(),
  crunchyrollId: text("crunchyroll_id").notNull().unique(),
  series: text("series").notNull(),
  title: text("title").notNull(),
  thumbnail: text("thumbnail"),
  language: text("language").notNull(), // "sub" or "dub"
  releaseDate: timestamp("release_date").notNull(),
  duration: integer("duration"), // in minutes
  addedToCalendar: boolean("added_to_calendar").notNull().default(false),
  calendarEventId: text("calendar_event_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const userSettings = pgTable("user_settings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  syncTime: text("sync_time").notNull().default("08:00"),
  dailyAutoSync: boolean("daily_auto_sync").notNull().default(true),
  trackedSeries: text("tracked_series").array().notNull().default([]),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertEpisodeSchema = createInsertSchema(episodes).omit({
  id: true,
  createdAt: true,
});

export const insertUserSettingsSchema = createInsertSchema(userSettings).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertEpisode = z.infer<typeof insertEpisodeSchema>;
export type Episode = typeof episodes.$inferSelect;
export type InsertUserSettings = z.infer<typeof insertUserSettingsSchema>;
export type UserSettings = typeof userSettings.$inferSelect;
