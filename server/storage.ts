import { users, episodes, userSettings, type User, type InsertUser, type Episode, type InsertEpisode, type UserSettings, type InsertUserSettings } from "@shared/schema";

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

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private episodes: Map<number, Episode>;
  private userSettings: Map<number, UserSettings>;
  private currentUserId: number;
  private currentEpisodeId: number;
  private currentSettingsId: number;

  constructor() {
    this.users = new Map();
    this.episodes = new Map();
    this.userSettings = new Map();
    this.currentUserId = 1;
    this.currentEpisodeId = 1;
    this.currentSettingsId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { 
      ...insertUser, 
      id, 
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getEpisodes(date?: Date): Promise<Episode[]> {
    const allEpisodes = Array.from(this.episodes.values());
    if (!date) return allEpisodes;
    
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);
    
    return allEpisodes.filter(episode => {
      const episodeDate = new Date(episode.releaseDate);
      return episodeDate >= targetDate && episodeDate < nextDay;
    });
  }

  async getEpisodeById(id: number): Promise<Episode | undefined> {
    return this.episodes.get(id);
  }

  async getEpisodeBycrunchyrollId(crunchyrollId: string): Promise<Episode | undefined> {
    return Array.from(this.episodes.values()).find(episode => episode.crunchyrollId === crunchyrollId);
  }

  async createEpisode(insertEpisode: InsertEpisode): Promise<Episode> {
    const id = this.currentEpisodeId++;
    const episode: Episode = { 
      ...insertEpisode, 
      id, 
      createdAt: new Date()
    };
    this.episodes.set(id, episode);
    return episode;
  }

  async updateEpisode(id: number, updates: Partial<InsertEpisode>): Promise<Episode | undefined> {
    const episode = this.episodes.get(id);
    if (!episode) return undefined;
    
    const updatedEpisode = { ...episode, ...updates };
    this.episodes.set(id, updatedEpisode);
    return updatedEpisode;
  }

  async getEpisodesByLanguage(language: string, date?: Date): Promise<Episode[]> {
    const episodes = await this.getEpisodes(date);
    if (language === "both") return episodes;
    return episodes.filter(episode => episode.language === language);
  }

  async getUserSettings(userId: number): Promise<UserSettings | undefined> {
    return Array.from(this.userSettings.values()).find(settings => settings.userId === userId);
  }

  async createUserSettings(insertSettings: InsertUserSettings): Promise<UserSettings> {
    const id = this.currentSettingsId++;
    const settings: UserSettings = { ...insertSettings, id };
    this.userSettings.set(id, settings);
    return settings;
  }

  async updateUserSettings(userId: number, updates: Partial<InsertUserSettings>): Promise<UserSettings | undefined> {
    const settings = Array.from(this.userSettings.values()).find(s => s.userId === userId);
    if (!settings) return undefined;
    
    const updatedSettings = { ...settings, ...updates };
    this.userSettings.set(settings.id, updatedSettings);
    return updatedSettings;
  }

  async getWeeklyEpisodeCount(): Promise<number> {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    return Array.from(this.episodes.values()).filter(episode => 
      new Date(episode.releaseDate) >= weekAgo
    ).length;
  }

  async getAddedEpisodeCount(): Promise<number> {
    return Array.from(this.episodes.values()).filter(episode => 
      episode.addedToCalendar
    ).length;
  }

  async getTrackedSeriesCount(userId: number): Promise<number> {
    const settings = await this.getUserSettings(userId);
    return settings?.trackedSeries.length || 0;
  }
}

export const storage = new MemStorage();
