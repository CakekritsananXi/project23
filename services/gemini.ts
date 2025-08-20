import { GoogleGenerativeAI } from '@google/generative-ai';
import { SocialPlatform } from '../types/platform';

const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

class GeminiService {
  private model = genAI.getGenerativeModel({ model: 'gemini-pro' });

  async generateContent(
    prompt: string,
    platforms: SocialPlatform[],
    options: {
      tone?: 'professional' | 'casual' | 'friendly' | 'formal';
      length?: 'short' | 'medium' | 'long';
      includeHashtags?: boolean;
      includeEmojis?: boolean;
    } = {}
  ): Promise<string> {
    try {
      const platformConstraints = this.getPlatformConstraints(platforms);
      const toneInstruction = this.getToneInstruction(options.tone);
      const lengthInstruction = this.getLengthInstruction(options.length);

      const fullPrompt = `
        Create engaging social media content based on this prompt: "${prompt}"
        
        Requirements:
        - Target platforms: ${platforms.join(', ')}
        - Tone: ${toneInstruction}
        - Length: ${lengthInstruction}
        - Platform constraints: ${platformConstraints}
        ${options.includeHashtags ? '- Include relevant hashtags' : '- Do not include hashtags'}
        ${options.includeEmojis ? '- Include appropriate emojis' : '- Minimal emoji use'}
        
        Generate content that is engaging, authentic, and optimized for the specified platforms.
        Return only the content without any additional formatting or explanations.
      `;

      const result = await this.model.generateContent(fullPrompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error generating content with Gemini:', error);
      throw new Error('Failed to generate AI content');
    }
  }

  async rewriteContent(
    originalContent: string,
    platforms: SocialPlatform[],
    style: 'improve' | 'shorten' | 'expand' | 'professional' | 'casual' = 'improve'
  ): Promise<string> {
    try {
      const platformConstraints = this.getPlatformConstraints(platforms);
      const styleInstruction = this.getRewriteStyleInstruction(style);

      const prompt = `
        Rewrite the following social media content: "${originalContent}"
        
        Requirements:
        - Target platforms: ${platforms.join(', ')}
        - Style: ${styleInstruction}
        - Platform constraints: ${platformConstraints}
        - Maintain the original message and intent
        - Make it more engaging and platform-appropriate
        
        Return only the rewritten content without any additional formatting or explanations.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error rewriting content with Gemini:', error);
      throw new Error('Failed to rewrite content');
    }
  }

  async generateHashtags(
    content: string,
    platforms: SocialPlatform[],
    maxHashtags: number = 10
  ): Promise<string[]> {
    try {
      const prompt = `
        Generate relevant hashtags for this social media content: "${content}"
        
        Requirements:
        - Target platforms: ${platforms.join(', ')}
        - Maximum ${maxHashtags} hashtags
        - Mix of popular and niche hashtags
        - Relevant to the content and target audience
        - Platform-appropriate (consider character limits)
        
        Return only the hashtags as a comma-separated list without the # symbol.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const hashtagsText = response.text();
      
      return hashtagsText
        .split(',')
        .map(tag => tag.trim().replace('#', ''))
        .filter(tag => tag.length > 0)
        .slice(0, maxHashtags);
    } catch (error) {
      console.error('Error generating hashtags with Gemini:', error);
      throw new Error('Failed to generate hashtags');
    }
  }

  async generateImageAltText(imageDescription: string): Promise<string> {
    try {
      const prompt = `
        Generate accessible alt text for a social media image based on this description: "${imageDescription}"
        
        Requirements:
        - Concise but descriptive
        - Accessible for screen readers
        - Under 125 characters
        - Focus on important visual elements
        - Professional tone
        
        Return only the alt text without any additional formatting or explanations.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Error generating alt text with Gemini:', error);
      throw new Error('Failed to generate alt text');
    }
  }

  async analyzeSentiment(content: string): Promise<{
    sentiment: 'positive' | 'negative' | 'neutral';
    confidence: number;
    suggestions?: string[];
  }> {
    try {
      const prompt = `
        Analyze the sentiment of this social media content: "${content}"
        
        Provide:
        1. Overall sentiment (positive, negative, or neutral)
        2. Confidence score (0-1)
        3. If negative, provide 2-3 suggestions to improve the tone
        
        Format your response as JSON with keys: sentiment, confidence, suggestions (array, optional)
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const analysisText = response.text();
      
      try {
        return JSON.parse(analysisText);
      } catch {
        // Fallback if JSON parsing fails
        return {
          sentiment: 'neutral',
          confidence: 0.5,
        };
      }
    } catch (error) {
      console.error('Error analyzing sentiment with Gemini:', error);
      throw new Error('Failed to analyze sentiment');
    }
  }

  private getPlatformConstraints(platforms: SocialPlatform[]): string {
    const constraints: string[] = [];
    
    if (platforms.includes('twitter')) {
      constraints.push('Twitter: 280 characters max');
    }
    if (platforms.includes('instagram')) {
      constraints.push('Instagram: 2,200 characters max, hashtags work well');
    }
    if (platforms.includes('linkedin')) {
      constraints.push('LinkedIn: Professional tone, 3,000 characters max');
    }
    if (platforms.includes('facebook')) {
      constraints.push('Facebook: Engaging, conversational tone');
    }
    if (platforms.includes('tiktok')) {
      constraints.push('TikTok: Trendy, youth-oriented language');
    }
    
    return constraints.join('; ');
  }

  private getToneInstruction(tone?: string): string {
    switch (tone) {
      case 'professional':
        return 'Professional, authoritative, and business-appropriate';
      case 'casual':
        return 'Casual, relaxed, and conversational';
      case 'friendly':
        return 'Friendly, warm, and approachable';
      case 'formal':
        return 'Formal, structured, and polished';
      default:
        return 'Engaging and authentic';
    }
  }

  private getLengthInstruction(length?: string): string {
    switch (length) {
      case 'short':
        return 'Concise and to the point (under 100 characters)';
      case 'medium':
        return 'Moderate length with good detail (100-300 characters)';
      case 'long':
        return 'Comprehensive and detailed (300+ characters)';
      default:
        return 'Appropriate length for the platforms';
    }
  }

  private getRewriteStyleInstruction(style: string): string {
    switch (style) {
      case 'improve':
        return 'Enhance clarity, engagement, and impact';
      case 'shorten':
        return 'Make more concise while preserving key messages';
      case 'expand':
        return 'Add more detail and context';
      case 'professional':
        return 'Make more professional and business-appropriate';
      case 'casual':
        return 'Make more casual and conversational';
      default:
        return 'Improve overall quality and engagement';
    }
  }
}

export const geminiService = new GeminiService();