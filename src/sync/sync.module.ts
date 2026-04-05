import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { InsightsModule } from '../insights/insights.module';
import { MetaModule } from '../meta/meta.module';
import { INSIGHTS_SYNC_QUEUE } from './sync.constants';
import { SyncController } from './sync.controller';
import { SyncProcessor } from './sync.processor';
import { SyncService } from './sync.service';

@Module({
  imports: [
    BullModule.registerQueue({ name: INSIGHTS_SYNC_QUEUE }),
    MetaModule,
    InsightsModule,
  ],
  controllers: [SyncController],
  providers: [SyncService, SyncProcessor],
})
export class SyncModule {}
