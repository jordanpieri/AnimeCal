import { users, episodes, userSettings, type User, type InsertUser, type Episode, type InsertEpisode, type UserSettings, type InsertUserSettings } from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lt } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<InsertUser>): Promise<User | undefined>;

  // Episode operations
  getEpisodes(date?: Date): Promise<Episode[]>;
  getEpisodeById(id: number): Promise<Episode | undefined>;
  getEpisodeBycrunchyrollId(crunchyrollId: string): Promise<Episode | undefined>;
  createEpisode(episode: InsertEpisode): Promise<Episode>;
  updateEpisode(id: number, updates: Partial<InsertEpisode>): Promise<Episode | undefined>;
  getEpisodesByLanguage(language: string, date?: Date): Promise<Episode[]>;

  // User settings operations
  getUserSettings(userId: number): Promise<UserSettings | undefined>;
  createUserSettings(settings: InsertUserSettings): Promise<UserSettings>;
  updateUserSettings(userId: number, updates: Partial<InsertUserSettings>): Promise<UserSettings | undefined>;

  // Statistics
  getWeeklyEpisodeCount(): Promise<number>;
  getAddedEpisodeCount(): Promise<number>;
  getTrackedSeriesCount(userId: number): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async getEpisodes(date?: Date): Promise<Episode[]> {
    if (!date) {
      return await db.select().from(episodes);
    }
    
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);
    
    return await db.select()
      .from(episodes)
      .where(and(
        gte(episodes.releaseDate, targetDate),
        lt(episodes.releaseDate, nextDay)
      ));
  }

  async getEpisodeById(id: number): Promise<Episode | undefined> {
    const [episode] = await db.select().from(episodes).where(eq(episodes.id, id));
    return episode || undefined;
  }

  async getEpisodeBycrunchyrollId(crunchyrollId: string): Promise<Episode | undefined> {
    const [episode] = await db.select().from(episodes).where(eq(episodes.crunchyrollId, crunchyrollId));
    return episode || undefined;
  }

  async createEpisode(insertEpisode: InsertEpisode): Promise<Episode> {
    const [episode] = await db
      .insert(episodes)
      .values(insertEpisode)
      .returning();
    return episode;
  }

  async updateEpisode(id: number, updates: Partial<InsertEpisode>): Promise<Episode | undefined> {
    const [episode] = await db
      .update(episodes)
      .set(updates)
      .where(eq(episodes.id, id))
      .returning();
    return episode || undefined;
  }

  async getEpisodesByLanguage(language: string, date?: Date): Promise<Episode[]> {
    const episodeList = await this.getEpisodes(date);
    if (language === "both") return episodeList;
    return episodeList.filter(episode => episode.language === language);
  }

  async getUserSettings(userId: number): Promise<UserSettings | undefined> {
    const [settings] = await db.select().from(userSettings).where(eq(userSettings.userId, userId));
    return settings || undefined;
  }

  async createUserSettings(insertSettings: InsertUserSettings): Promise<UserSettings> {
    const [settings] = await db
      .insert(userSettings)
      .values(insertSettings)
      .returning();
    return settings;
  }

  async updateUserSettings(userId: number, updates: Partial<InsertUserSettings>): Promise<UserSettings | undefined> {
    const [settings] = await db
      .update(userSettings)
      .set(updates)
      .where(eq(userSettings.userId, userId))
      .returning();
    return settings || undefined;
  }

  async getWeeklyEpisodeCount(): Promise<number> {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const result = await db.select()
      .from(episodes)
      .where(gte(episodes.releaseDate, weekAgo));
    
    return result.length;
  }

  async getAddedEpisodeCount(): Promise<number> {
    const result = await db.select()
      .from(episodes)
      .where(eq(episodes.addedToCalendar, true));
    
    return result.length;
  }

  async getTrackedSeriesCount(userId: number): Promise<number> {
    const settings = await this.getUserSettings(userId);
    return settings?.trackedSeries.length || 0;
  }
}

export const storage = new DatabaseStorage();
