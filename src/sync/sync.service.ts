import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { INSIGHTS_SYNC_QUEUE } from './sync.constants';

export type SyncJobData = {
  date: string;
};

@Injectable()
export class SyncService {
  constructor(
    @InjectQueue(INSIGHTS_SYNC_QUEUE)
    private readonly syncQueue: Queue<SyncJobData>,
  ) {}

  async enqueue(date: string) {
    const job = await this.syncQueue.add(
      'sync-insights',
      { date },
      {
        removeOnComplete: 200,
        removeOnFail: 200,
      },
    );

    return {
      jobId: job.id,
      status: 'queued',
      date,
    };
  }
}
