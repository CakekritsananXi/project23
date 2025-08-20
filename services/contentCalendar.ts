
import { geminiService } from './gemini';
import { SocialPlatform } from '../types/platform';

export interface ContentSuggestion {
  id: string;
  title: string;
  description: string;
  suggestedDate: string;
  platforms: SocialPlatform[];
  contentType: 'post' | 'series' | 'seasonal' | 'trending';
  priority: 'high' | 'medium' | 'low';
  tags: string[];
  estimatedEngagement: number;
}

export interface OptimalTimeSlot {
  platform: SocialPlatform;
  dayOfWeek: number;
  hour: number;
  engagementScore: number;
  audienceSize: number;
}

export interface ContentGap {
  date: string;
  platforms: SocialPlatform[];
  reason: string;
  suggestion: string;
  impact: 'high' | 'medium' | 'low';
}

export interface ContentSeries {
  id: string;
  name: string;
  description: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  platforms: SocialPlatform[];
  nextScheduledDate: string;
  totalPosts: number;
  completedPosts: number;
}

class ContentCalendarService {
  
  async generateMonthlyContentPlan(
    year: number,
    month: number,
    platforms: SocialPlatform[],
    brandInfo: {
      industry: string;
      tone: string;
      targetAudience: string;
    }
  ): Promise<ContentSuggestion[]> {
    try {
      const startDate = new Date(year, month, 1);
      const endDate = new Date(year, month + 1, 0);
      
      const prompt = `Create a comprehensive content calendar for ${brandInfo.industry} business targeting ${brandInfo.targetAudience} from ${startDate.toDateString()} to ${endDate.toDateString()}.

      Brand tone: ${brandInfo.tone}
      Platforms: ${platforms.join(', ')}
      
      Include:
      1. Weekly content themes (e.g., Monday Motivation, Feature Friday)
      2. Seasonal and trending content opportunities
      3. Educational and value-driven posts
      4. Behind-the-scenes content
      5. User-generated content campaigns
      6. Product/service highlights
      7. Community engagement posts
      
      For each suggestion, provide:
      - Engaging title
      - Detailed description
      - Suggested posting date
      - Target platforms
      - Content type (post/series/seasonal/trending)
      - Priority level (high/medium/low)
      - Relevant hashtags
      
      Return as JSON array with proper structure.`;

      const response = await geminiService.generateContent(
        prompt,
        platforms,
        {
          tone: brandInfo.tone as any,
          length: 'long',
          includeHashtags: true,
        }
      );

      try {
        const suggestions = JSON.parse(response);
        return suggestions.map((s: any, index: number) => ({
          id: `cal_${Date.now()}_${index}`,
          title: s.title || `Content Idea ${index + 1}`,
          description: s.description || '',
          suggestedDate: s.suggestedDate || new Date().toISOString().split('T')[0],
          platforms: s.platforms || platforms,
          contentType: s.contentType || 'post',
          priority: s.priority || 'medium',
          tags: s.tags || [],
          estimatedEngagement: Math.random() * 100, // Mock engagement prediction
        }));
      } catch {
        return this.generateFallbackSuggestions(startDate, endDate, platforms);
      }
    } catch (error) {
      console.error('Error generating monthly content plan:', error);
      return this.generateFallbackSuggestions(new Date(year, month, 1), new Date(year, month + 1, 0), platforms);
    }
  }

  async analyzeOptimalPostingTimes(
    platforms: SocialPlatform[],
    historicalData?: any[]
  ): Promise<OptimalTimeSlot[]> {
    // In production, this would analyze historical engagement data
    // For now, return industry-standard optimal times
    const optimalTimes: OptimalTimeSlot[] = [
      // Facebook
      { platform: 'facebook', dayOfWeek: 1, hour: 9, engagementScore: 0.85, audienceSize: 1000 },
      { platform: 'facebook', dayOfWeek: 3, hour: 14, engagementScore: 0.79, audienceSize: 1200 },
      { platform: 'facebook', dayOfWeek: 5, hour: 15, engagementScore: 0.82, audienceSize: 1100 },
      
      // Instagram
      { platform: 'instagram', dayOfWeek: 2, hour: 11, engagementScore: 0.92, audienceSize: 800 },
      { platform: 'instagram', dayOfWeek: 4, hour: 14, engagementScore: 0.88, audienceSize: 950 },
      { platform: 'instagram', dayOfWeek: 5, hour: 17, engagementScore: 0.86, audienceSize: 1050 },
      
      // LinkedIn
      { platform: 'linkedin', dayOfWeek: 2, hour: 10, engagementScore: 0.91, audienceSize: 600 },
      { platform: 'linkedin', dayOfWeek: 3, hour: 12, engagementScore: 0.87, audienceSize: 700 },
      { platform: 'linkedin', dayOfWeek: 4, hour: 9, engagementScore: 0.89, audienceSize: 650 },
      
      // Twitter
      { platform: 'twitter', dayOfWeek: 2, hour: 8, engagementScore: 0.76, audienceSize: 500 },
      { platform: 'twitter', dayOfWeek: 3, hour: 12, engagementScore: 0.72, audienceSize: 550 },
      { platform: 'twitter', dayOfWeek: 5, hour: 17, engagementScore: 0.74, audienceSize: 480 },
    ];

    return optimalTimes.filter(time => platforms.includes(time.platform));
  }

  async detectContentGaps(
    existingPosts: any[],
    optimalTimes: OptimalTimeSlot[],
    dateRange: { start: Date; end: Date }
  ): Promise<ContentGap[]> {
    const gaps: ContentGap[] = [];
    const currentDate = new Date(dateRange.start);
    
    while (currentDate <= dateRange.end) {
      const dayOfWeek = currentDate.getDay();
      const dateStr = currentDate.toISOString().split('T')[0];
      
      // Check if there are optimal times for this day
      const dayOptimalTimes = optimalTimes.filter(ot => ot.dayOfWeek === dayOfWeek);
      
      if (dayOptimalTimes.length > 0) {
        // Check if there are existing posts for this date
        const hasPostsForDate = existingPosts.some(post => 
          post.scheduledDate === dateStr || post.publishedDate === dateStr
        );
        
        if (!hasPostsForDate && Math.random() > 0.6) { // Simulate gap detection
          const platforms = dayOptimalTimes.map(ot => ot.platform);
          gaps.push({
            date: dateStr,
            platforms,
            reason: `No content scheduled for optimal engagement time (${dayOptimalTimes[0].hour}:00)`,
            suggestion: this.generateGapSuggestion(platforms),
            impact: dayOptimalTimes[0].engagementScore > 0.8 ? 'high' : 'medium',
          });
        }
      }
      
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return gaps.slice(0, 10); // Limit to 10 gaps to avoid overwhelming the user
  }

  async createContentSeries(
    seriesName: string,
    description: string,
    frequency: 'daily' | 'weekly' | 'monthly',
    platforms: SocialPlatform[],
    startDate: Date,
    numberOfPosts: number
  ): Promise<ContentSeries> {
    const series: ContentSeries = {
      id: `series_${Date.now()}`,
      name: seriesName,
      description,
      frequency,
      platforms,
      nextScheduledDate: startDate.toISOString().split('T')[0],
      totalPosts: numberOfPosts,
      completedPosts: 0,
    };

    return series;
  }

  async generateSeriesContent(
    series: ContentSeries,
    postNumber: number
  ): Promise<string> {
    const prompt = `Generate content for post #${postNumber} in the "${series.name}" series.
    
    Series description: ${series.description}
    Frequency: ${series.frequency}
    Platforms: ${series.platforms.join(', ')}
    
    Make it engaging, valuable to the audience, and consistent with the series theme.
    Include relevant hashtags and maintain brand voice.`;

    return geminiService.generateContent(
      prompt,
      series.platforms,
      {
        tone: 'friendly',
        length: 'medium',
        includeHashtags: true,
        includeEmojis: true,
      }
    );
  }

  private generateFallbackSuggestions(
    startDate: Date,
    endDate: Date,
    platforms: SocialPlatform[]
  ): ContentSuggestion[] {
    const suggestions: ContentSuggestion[] = [
      {
        id: 'fallback_1',
        title: 'Monday Motivation',
        description: 'Start the week with an inspiring quote or success story to motivate your audience',
        suggestedDate: this.getNextWeekday(startDate, 1).toISOString().split('T')[0],
        platforms,
        contentType: 'series',
        priority: 'high',
        tags: ['motivation', 'mondaymotivation', 'inspiration'],
        estimatedEngagement: 85,
      },
      {
        id: 'fallback_2',
        title: 'Behind the Scenes',
        description: 'Show your audience what goes on behind the scenes of your business',
        suggestedDate: this.getNextWeekday(startDate, 3).toISOString().split('T')[0],
        platforms: platforms.filter(p => ['instagram', 'tiktok'].includes(p)),
        contentType: 'post',
        priority: 'medium',
        tags: ['behindthescenes', 'business', 'transparency'],
        estimatedEngagement: 72,
      },
      {
        id: 'fallback_3',
        title: 'Feature Friday',
        description: 'Highlight a product, service, or team member every Friday',
        suggestedDate: this.getNextWeekday(startDate, 5).toISOString().split('T')[0],
        platforms,
        contentType: 'series',
        priority: 'high',
        tags: ['featurefriday', 'spotlight', 'team'],
        estimatedEngagement: 90,
      },
    ];

    return suggestions;
  }

  private getNextWeekday(date: Date, targetDay: number): Date {
    const resultDate = new Date(date);
    const currentDay = resultDate.getDay();
    const daysUntilTarget = (targetDay - currentDay + 7) % 7;
    resultDate.setDate(resultDate.getDate() + daysUntilTarget);
    return resultDate;
  }

  private generateGapSuggestion(platforms: SocialPlatform[]): string {
    const suggestions = [
      'Share customer testimonials or reviews',
      'Post behind-the-scenes content',
      'Create a poll or ask a question to encourage engagement',
      'Share industry news or insights',
      'Highlight a product or service feature',
      'Post user-generated content',
      'Share a quick tip or hack',
      'Create a carousel post with valuable information',
    ];

    return suggestions[Math.floor(Math.random() * suggestions.length)];
  }
}

export const contentCalendarService = new ContentCalendarService();
