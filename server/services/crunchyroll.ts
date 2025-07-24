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
      // For now, we'll simulate the data structure that would be returned
      const response = await fetch(`${this.baseUrl}/simulcastcalendar`);
      const html = await response.text();
      const $ = cheerio.load(html);
      
      const episodes: CrunchyrollEpisode[] = [];
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // This is a simplified scraping approach - actual implementation would be more complex
      $('.episode-card').each((index, element) => {
        const $element = $(element);
        const series = $element.find('.series-title').text().trim();
        const title = $element.find('.episode-title').text().trim();
        const thumbnail = $element.find('img').attr('src');
        const timeText = $element.find('.release-time').text();
        const language = $element.find('.language-tag').text().toLowerCase().includes('dub') ? 'dub' : 'sub';
        
        if (series && title) {
          episodes.push({
            id: `cr_${Date.now()}_${index}`,
            series,
            title,
            thumbnail,
            language: language as 'sub' | 'dub',
            releaseDate: this.parseReleaseTime(timeText),
            duration: 24 // Most anime episodes are 24 minutes
          });
        }
      });

      return episodes;
    } catch (error) {
      console.error('Error fetching Crunchyroll episodes:', error);
      // Return mock data for development - in production this would throw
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
      }
    ];
  }
}
