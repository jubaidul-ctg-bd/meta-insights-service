import { Injectable } from '@nestjs/common';
import { RateLimitError } from '../common/errors/rate-limit.error';

export type MetaInsight = {
  campaignId: string;
  impressions: number;
  clicks: number;
  spend: number;
  date: string;
};

@Injectable()
export class MockMetaApiService {
  private readonly campaignIds = [
    'cmp_1001',
    'cmp_1002',
    'cmp_1003',
    'cmp_1004',
  ];

  fetchInsights(date: string): MetaInsight[] {
    const random = Math.random();

    if (random < 0.2) {
      const retryAfterMs = 2_000 + Math.floor(Math.random() * 4_000);
      throw new RateLimitError(retryAfterMs);
    }

    if (random < 0.45) {
      throw new Error('Meta API temporary failure');
    }

    return this.campaignIds.map((campaignId) => {
      const impressions = this.randomInRange(5_000, 25_000);
      const clicks = this.randomInRange(100, 2_000);
      const spend = Number((clicks * (0.4 + Math.random() * 1.6)).toFixed(2));

      return {
        campaignId,
        impressions,
        clicks,
        spend,
        date,
      };
    });
  }

  private randomInRange(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}
