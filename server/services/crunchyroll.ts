import * as cheerio from 'cheerio';

export interface CrunchyrollEpisode {
  id: string;
  series: string;
  title: string;
  thumbnail?: string;
  language: 'sub' | 'dub';
  releaseDate: Date;
  duration?: number;
}

export class CrunchyrollService {
  private baseUrl = 'https://www.crunchyroll.com';

  async fetchTodaysEpisodes(): Promise<CrunchyrollEpisode[]> {
    try {
      // In a real implementation, this would scrape Crunchyroll's release schedule
      // For development, we return mock data to demonstrate the functionality
      console.log('Fetching today\'s episodes from Crunchyroll...');
      return this.getMockEpisodes();
    } catch (error) {
      console.error('Error fetching Crunchyroll episodes:', error);
      return this.getMockEpisodes();
    }
  }

  private parseReleaseTime(timeText: string): Date {
    // Parse time strings like "10:00 AM JST" or "1:45 PM JST"
    const today = new Date();
    const timeMatch = timeText.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    
    if (timeMatch) {
      let hours = parseInt(timeMatch[1]);
      const minutes = parseInt(timeMatch[2]);
      const ampm = timeMatch[3].toUpperCase();
      
      if (ampm === 'PM' && hours !== 12) {
        hours += 12;
      } else if (ampm === 'AM' && hours === 12) {
        hours = 0;
      }
      
      // Convert JST to local time (assuming JST is UTC+9)
      const jstOffset = 9 * 60; // JST is UTC+9
      const localOffset = today.getTimezoneOffset();
      const totalOffset = jstOffset + localOffset;
      
      const releaseTime = new Date(today);
      releaseTime.setHours(hours, minutes, 0, 0);
      releaseTime.setMinutes(releaseTime.getMinutes() - totalOffset);
      
      return releaseTime;
    }
    
    return today;
  }

  private getMockEpisodes(): CrunchyrollEpisode[] {
    const today = new Date();
    return [
      {
        id: 'cr_demon_slayer_12',
        series: 'Demon Slayer: Kimetsu no Yaiba',
        title: 'Episode 12: The Bonds of Family',
        thumbnail: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300',
        language: 'sub',
        releaseDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 10, 0),
        duration: 24
      },
      {
        id: 'cr_attack_titan_28',
        series: 'Attack on Titan: Final Season',
        title: 'Episode 28: The Dawn of Humanity',
        thumbnail: 'https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300',
        language: 'sub',
        releaseDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 13, 45),
        duration: 24
      },
      {
        id: 'cr_jujutsu_kaisen_18',
        series: 'Jujutsu Kaisen',
        title: 'Episode 18: Sage',
        thumbnail: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300&sat=-100',
        language: 'sub',
        releaseDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 30),
        duration: 24
      },
      {
        id: 'cr_chainsaw_man_5',
        series: 'Chainsaw Man',
        title: 'Episode 5: Gun Devil',
        thumbnail: 'https://images.unsplash.com/photo-1599582909646-6d04d35444fc?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300',
        language: 'dub',
        releaseDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 14, 30),
        duration: 24
      },
      {
        id: 'cr_spy_family_15',
        series: 'SPY x FAMILY',
        title: 'Episode 15: New Family Member',
        thumbnail: 'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300',
        language: 'dub',
        releaseDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 16, 0),
        duration: 24
      }
    ];
  }
}
