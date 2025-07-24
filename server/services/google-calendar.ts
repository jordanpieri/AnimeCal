import { google } from 'googleapis';
import type { Episode } from '@shared/schema';

export class GoogleCalendarService {
  private calendar: any;

  constructor(accessToken: string, refreshToken: string) {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    oauth2Client.setCredentials({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    this.calendar = google.calendar({ version: 'v3', auth: oauth2Client });
  }

  async createCalendar(name: string = 'Anime Episodes'): Promise<string> {
    try {
      const calendar = {
        summary: name,
        description: 'Crunchyroll anime episode releases tracked by CrunchyCal',
        timeZone: 'UTC',
      };

      const response = await this.calendar.calendars.insert({
        resource: calendar,
      });

      return response.data.id;
    } catch (error) {
      console.error('Error creating calendar:', error);
      throw new Error('Failed to create calendar');
    }
  }

  async createEpisodeEvent(episode: Episode, calendarId: string, reminderMinutes: number = 15): Promise<string> {
    try {
      const startTime = new Date(episode.releaseDate);
      const endTime = new Date(startTime.getTime() + (episode.duration || 24) * 60000);

      const event = {
        summary: `${episode.series} - ${episode.title}`,
        description: `New episode release on Crunchyroll\n\nSeries: ${episode.series}\nEpisode: ${episode.title}\nLanguage: ${episode.language.toUpperCase()}\n\nAdded by CrunchyCal`,
        start: {
          dateTime: startTime.toISOString(),
          timeZone: 'UTC',
        },
        end: {
          dateTime: endTime.toISOString(),
          timeZone: 'UTC',
        },
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'popup', minutes: reminderMinutes },
          ],
        },
      };

      const response = await this.calendar.events.insert({
        calendarId: calendarId,
        resource: event,
      });

      return response.data.id;
    } catch (error) {
      console.error('Error creating calendar event:', error);
      throw new Error('Failed to create calendar event');
    }
  }

  async deleteEvent(calendarId: string, eventId: string): Promise<void> {
    try {
      await this.calendar.events.delete({
        calendarId: calendarId,
        eventId: eventId,
      });
    } catch (error) {
      console.error('Error deleting calendar event:', error);
      throw new Error('Failed to delete calendar event');
    }
  }

  static getAuthUrl(): string {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    const scopes = [
      'https://www.googleapis.com/auth/calendar',
      'https://www.googleapis.com/auth/userinfo.email',
    ];

    return oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent',
    });
  }

  static async getTokensFromCode(code: string): Promise<{ access_token: string; refresh_token: string; email: string }> {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // Get user email
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const userInfo = await oauth2.userinfo.get();

    return {
      access_token: tokens.access_token!,
      refresh_token: tokens.refresh_token!,
      email: userInfo.data.email!,
    };
  }
}
