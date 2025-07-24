import * as cron from 'node-cron';
import { storage } from '../storage';
import { CrunchyrollService } from './crunchyroll';
import { GoogleCalendarService } from './google-calendar';

export class SchedulerService {
  private crunchyrollService: CrunchyrollService;
  private isRunning: boolean = false;

  constructor() {
    this.crunchyrollService = new CrunchyrollService();
  }

  start(): void {
    if (this.isRunning) return;

    // Run daily at 8 AM
    cron.schedule('0 8 * * *', async () => {
      console.log('Running daily episode sync...');
      await this.syncDailyEpisodes();
    });

    // Also run every hour during peak release times (9 AM - 9 PM JST)
    cron.schedule('0 9-21 * * *', async () => {
      console.log('Running hourly episode check...');
      await this.syncDailyEpisodes();
    });

    this.isRunning = true;
    console.log('Scheduler started');
  }

  stop(): void {
    if (!this.isRunning) return;
    cron.destroy();
    this.isRunning = false;
    console.log('Scheduler stopped');
  }

  async syncDailyEpisodes(): Promise<void> {
    try {
      // Fetch today's episodes from Crunchyroll
      const crunchyrollEpisodes = await this.crunchyrollService.fetchTodaysEpisodes();
      console.log(`Fetched ${crunchyrollEpisodes.length} episodes from Crunchyroll`);
      
      let createdCount = 0;
      for (const crEpisode of crunchyrollEpisodes) {
        // Check if episode already exists
        const existingEpisode = await storage.getEpisodeBycrunchyrollId(crEpisode.id);
        
        if (!existingEpisode) {
          // Create new episode
          const episode = await storage.createEpisode({
            crunchyrollId: crEpisode.id,
            series: crEpisode.series,
            title: crEpisode.title,
            thumbnail: crEpisode.thumbnail || null,
            language: crEpisode.language,
            releaseDate: crEpisode.releaseDate,
            duration: crEpisode.duration || null,
            addedToCalendar: false,
            calendarEventId: null,
          });

          console.log(`Created episode: ${episode.series} - ${episode.title}`);
          createdCount++;

          // Auto-add to calendar for users with auto-add enabled
          await this.autoAddToCalendars(episode);
        } else {
          console.log(`Episode already exists: ${crEpisode.series} - ${crEpisode.title}`);
        }
      }

      console.log(`Synced ${createdCount} new episodes out of ${crunchyrollEpisodes.length} total`);
    } catch (error) {
      console.error('Error syncing daily episodes:', error);
    }
  }

  private async autoAddToCalendars(episode: any): Promise<void> {
    // Get all users with auto-add enabled
    // Note: In a real implementation, you'd iterate through users
    // For this demo, we'll just log the action
    console.log(`Auto-adding episode ${episode.title} to user calendars`);
  }

  async manualSync(): Promise<void> {
    console.log('Running manual episode sync...');
    await this.syncDailyEpisodes();
  }
}

export const scheduler = new SchedulerService();
