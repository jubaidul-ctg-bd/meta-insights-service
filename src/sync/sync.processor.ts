import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { RateLimitError } from '../common/errors/rate-limit.error';
import { InsightsService } from '../insights/insights.service';
import { MockMetaApiService } from '../meta/mock-meta-api.service';
import { INSIGHTS_SYNC_QUEUE } from './sync.constants';
import { SyncJobData } from './sync.service';

@Processor(INSIGHTS_SYNC_QUEUE)
export class SyncProcessor extends WorkerHost {
  private readonly logger = new Logger(SyncProcessor.name);

  constructor(
    private readonly metaApi: MockMetaApiService,
    private readonly insightsService: InsightsService,
  ) {
    super();
  }

  async process(job: Job<SyncJobData>): Promise<{ savedCount: number }> {
    this.logger.log(`Processing sync job ${job.id} for date ${job.data.date}`);

    const insights = await this.fetchWithRetries(job.data.date);
    await this.insightsService.upsertMany(insights);

    return { savedCount: insights.length };
  }

  private async fetchWithRetries(date: string) {
    const maxAttempts = 5;
    const baseDelayMs = 500;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        return this.metaApi.fetchInsights(date);
      } catch (error) {
        if (error instanceof RateLimitError) {
          const waitMs = error.retryAfterMs + this.randomJitter(150, 500);
          this.logger.warn(
            `Rate limited on attempt ${attempt}. Waiting ${waitMs}ms before retry.`,
          );
          await this.sleep(waitMs);
          continue;
        }

        if (attempt === maxAttempts) {
          throw error;
        }

        const backoffMs =
          baseDelayMs * 2 ** (attempt - 1) + this.randomJitter(100, 400);
        this.logger.warn(
          `Meta API failure on attempt ${attempt}. Retrying in ${backoffMs}ms.`,
        );
        await this.sleep(backoffMs);
      }
    }

    throw new Error('Unable to fetch insights after retry attempts');
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private randomJitter(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}
