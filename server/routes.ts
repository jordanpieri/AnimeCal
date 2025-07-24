import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertEpisodeSchema, insertUserSettingsSchema } from "@shared/schema";
import { CrunchyrollService } from "./services/crunchyroll";
import { GoogleCalendarService } from "./services/google-calendar";
import { scheduler } from "./services/scheduler";

export async function registerRoutes(app: Express): Promise<Server> {
  const crunchyrollService = new CrunchyrollService();

  // Start the scheduler
  scheduler.start();

  // Google OAuth routes
  app.get("/api/auth/google", (req, res) => {
    const authUrl = GoogleCalendarService.getAuthUrl();
    res.json({ authUrl });
  });

  app.post("/api/auth/google/callback", async (req, res) => {
    try {
      const { code } = req.body;
      const { access_token, refresh_token, email } = await GoogleCalendarService.getTokensFromCode(code);
      
      // Check if user exists
      let user = await storage.getUserByEmail(email);
      
      if (!user) {
        // Create new user
        user = await storage.createUser({
          email,
          googleAccessToken: access_token,
          googleRefreshToken: refresh_token,
          preferredLanguage: "sub",
          autoAddEpisodes: true,
          pushNotifications: false,
          reminderTime: 15,
          calendarId: null,
        });

        // Create default user settings
        await storage.createUserSettings({
          userId: user.id,
          syncTime: "08:00",
          dailyAutoSync: true,
          trackedSeries: [],
        });
      } else {
        // Update existing user tokens
        await storage.updateUser(user.id, {
          googleAccessToken: access_token,
          googleRefreshToken: refresh_token,
        });
      }

      // Create or get calendar
      if (!user.calendarId) {
        const calendarService = new GoogleCalendarService(access_token, refresh_token);
        const calendarId = await calendarService.createCalendar("Anime Episodes");
        await storage.updateUser(user.id, { calendarId });
        user.calendarId = calendarId;
      }

      res.json({ user });
    } catch (error) {
      console.error("Error in Google OAuth callback:", error);
      res.status(500).json({ error: "Authentication failed" });
    }
  });

  // Episodes routes
  app.get("/api/episodes", async (req, res) => {
    try {
      const { language, date } = req.query;
      const targetDate = date ? new Date(date as string) : new Date();
      
      // If no episodes exist, trigger sync to get mock data
      const allEpisodes = await storage.getEpisodes();
      if (allEpisodes.length === 0) {
        console.log("No episodes found, triggering sync...");
        await scheduler.manualSync();
      }
      
      let episodes;
      if (language && language !== "all") {
        episodes = await storage.getEpisodesByLanguage(language as string, targetDate);
      } else {
        episodes = await storage.getEpisodes(targetDate);
      }
      
      res.json(episodes);
    } catch (error) {
      console.error("Error fetching episodes:", error);
      res.status(500).json({ error: "Failed to fetch episodes" });
    }
  });

  app.post("/api/episodes/sync", async (req, res) => {
    try {
      await scheduler.manualSync();
      res.json({ message: "Episodes synced successfully" });
    } catch (error) {
      console.error("Error syncing episodes:", error);
      res.status(500).json({ error: "Failed to sync episodes" });
    }
  });

  app.post("/api/episodes/:id/add-to-calendar", async (req, res) => {
    try {
      const episodeId = parseInt(req.params.id);
      const { userId } = req.body;
      
      const episode = await storage.getEpisodeById(episodeId);
      const user = await storage.getUser(userId);
      
      if (!episode || !user || !user.googleAccessToken || !user.calendarId) {
        return res.status(400).json({ error: "Invalid episode, user, or missing calendar setup" });
      }

      const calendarService = new GoogleCalendarService(
        user.googleAccessToken,
        user.googleRefreshToken!
      );

      const eventId = await calendarService.createEpisodeEvent(
        episode,
        user.calendarId,
        user.reminderTime
      );

      await storage.updateEpisode(episodeId, {
        addedToCalendar: true,
        calendarEventId: eventId,
      });

      res.json({ message: "Episode added to calendar", eventId });
    } catch (error) {
      console.error("Error adding episode to calendar:", error);
      res.status(500).json({ error: "Failed to add episode to calendar" });
    }
  });

  // User settings routes
  app.get("/api/user/:id/settings", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const settings = await storage.getUserSettings(userId);
      res.json(settings);
    } catch (error) {
      console.error("Error fetching user settings:", error);
      res.status(500).json({ error: "Failed to fetch user settings" });
    }
  });

  app.put("/api/user/:id/settings", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const updates = req.body;
      
      const settings = await storage.updateUserSettings(userId, updates);
      res.json(settings);
    } catch (error) {
      console.error("Error updating user settings:", error);
      res.status(500).json({ error: "Failed to update user settings" });
    }
  });

  app.put("/api/user/:id", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const updates = req.body;
      
      const user = await storage.updateUser(userId, updates);
      res.json(user);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  // Statistics routes
  app.get("/api/stats", async (req, res) => {
    try {
      const weeklyEpisodes = await storage.getWeeklyEpisodeCount();
      const addedEpisodes = await storage.getAddedEpisodeCount();
      
      res.json({
        weeklyEpisodes,
        addedEpisodes,
        successRate: addedEpisodes > 0 ? ((addedEpisodes / weeklyEpisodes) * 100).toFixed(1) : "0.0",
      });
    } catch (error) {
      console.error("Error fetching statistics:", error);
      res.status(500).json({ error: "Failed to fetch statistics" });
    }
  });

  app.get("/api/user/:id/stats", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const seriesCount = await storage.getTrackedSeriesCount(userId);
      
      res.json({ seriesCount });
    } catch (error) {
      console.error("Error fetching user statistics:", error);
      res.status(500).json({ error: "Failed to fetch user statistics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
