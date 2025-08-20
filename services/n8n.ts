import axios from 'axios';
import { WorkflowAutomation, WorkflowAction } from '../types/platform';

const N8N_WEBHOOK_URL = process.env.EXPO_PUBLIC_N8N_WEBHOOK_URL!;

class N8nService {
  private api = axios.create({
    timeout: 30000,
  });

  async triggerWorkflow(
    workflowId: string,
    data: Record<string, any>
  ): Promise<any> {
    try {
      const response = await this.api.post(
        `${N8N_WEBHOOK_URL}/webhook/${workflowId}`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error triggering n8n workflow:', error);
      throw new Error('Failed to trigger automation workflow');
    }
  }

  async createContentGenerationWorkflow(
    userId: string,
    prompt: string,
    platforms: string[],
    scheduleTime?: string
  ): Promise<string> {
    try {
      const workflowData = {
        userId,
        action: 'generate_and_post',
        prompt,
        platforms,
        scheduleTime,
        timestamp: new Date().toISOString(),
      };

      const response = await this.triggerWorkflow('content-generation', workflowData);
      return response.workflowId || 'workflow-' + Date.now();
    } catch (error) {
      console.error('Error creating content generation workflow:', error);
      throw new Error('Failed to create content generation workflow');
    }
  }

  async createScheduledPostingWorkflow(
    userId: string,
    posts: Array<{
      content: string;
      platforms: string[];
      scheduleTime: string;
    }>
  ): Promise<string> {
    try {
      const workflowData = {
        userId,
        action: 'scheduled_posting',
        posts,
        timestamp: new Date().toISOString(),
      };

      const response = await this.triggerWorkflow('scheduled-posting', workflowData);
      return response.workflowId || 'workflow-' + Date.now();
    } catch (error) {
      console.error('Error creating scheduled posting workflow:', error);
      throw new Error('Failed to create scheduled posting workflow');
    }
  }

  async createAnalyticsWorkflow(
    userId: string,
    platforms: string[],
    reportFrequency: 'daily' | 'weekly' | 'monthly'
  ): Promise<string> {
    try {
      const workflowData = {
        userId,
        action: 'analytics_report',
        platforms,
        reportFrequency,
        timestamp: new Date().toISOString(),
      };

      const response = await this.triggerWorkflow('analytics-report', workflowData);
      return response.workflowId || 'workflow-' + Date.now();
    } catch (error) {
      console.error('Error creating analytics workflow:', error);
      throw new Error('Failed to create analytics workflow');
    }
  }

  async createContentApprovalWorkflow(
    userId: string,
    postId: string,
    approvers: string[]
  ): Promise<string> {
    try {
      const workflowData = {
        userId,
        action: 'content_approval',
        postId,
        approvers,
        timestamp: new Date().toISOString(),
      };

      const response = await this.triggerWorkflow('content-approval', workflowData);
      return response.workflowId || 'workflow-' + Date.now();
    } catch (error) {
      console.error('Error creating content approval workflow:', error);
      throw new Error('Failed to create content approval workflow');
    }
  }

  async createSocialListeningWorkflow(
    userId: string,
    keywords: string[],
    platforms: string[]
  ): Promise<string> {
    try {
      const workflowData = {
        userId,
        action: 'social_listening',
        keywords,
        platforms,
        timestamp: new Date().toISOString(),
      };

      const response = await this.triggerWorkflow('social-listening', workflowData);
      return response.workflowId || 'workflow-' + Date.now();
    } catch (error) {
      console.error('Error creating social listening workflow:', error);
      throw new Error('Failed to create social listening workflow');
    }
  }

  async pauseWorkflow(workflowId: string): Promise<void> {
    try {
      await this.triggerWorkflow('workflow-control', {
        action: 'pause',
        workflowId,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error pausing workflow:', error);
      throw new Error('Failed to pause workflow');
    }
  }

  async resumeWorkflow(workflowId: string): Promise<void> {
    try {
      await this.triggerWorkflow('workflow-control', {
        action: 'resume',
        workflowId,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error resuming workflow:', error);
      throw new Error('Failed to resume workflow');
    }
  }

  async deleteWorkflow(workflowId: string): Promise<void> {
    try {
      await this.triggerWorkflow('workflow-control', {
        action: 'delete',
        workflowId,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error deleting workflow:', error);
      throw new Error('Failed to delete workflow');
    }
  }

  // Webhook handlers for incoming n8n events
  async handleWebhookEvent(eventType: string, data: any): Promise<void> {
    try {
      switch (eventType) {
        case 'content_generated':
          await this.handleContentGenerated(data);
          break;
        case 'post_published':
          await this.handlePostPublished(data);
          break;
        case 'analytics_ready':
          await this.handleAnalyticsReady(data);
          break;
        case 'approval_required':
          await this.handleApprovalRequired(data);
          break;
        default:
          console.log('Unknown webhook event type:', eventType);
      }
    } catch (error) {
      console.error('Error handling webhook event:', error);
    }
  }

  private async handleContentGenerated(data: any): Promise<void> {
    // Handle AI-generated content ready for review/posting
    console.log('Content generated:', data);
    // Implement notification logic here
  }

  private async handlePostPublished(data: any): Promise<void> {
    // Handle successful post publication
    console.log('Post published:', data);
    // Update database, send notifications, etc.
  }

  private async handleAnalyticsReady(data: any): Promise<void> {
    // Handle analytics report generation
    console.log('Analytics ready:', data);
    // Send report to user, update dashboard, etc.
  }

  private async handleApprovalRequired(data: any): Promise<void> {
    // Handle content approval requests
    console.log('Approval required:', data);
    // Send notification to approvers
  }
}

export const n8nService = new N8nService();