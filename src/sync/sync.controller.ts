import { Body, Controller, Post } from '@nestjs/common';
import { TriggerSyncDto } from './dto/trigger-sync.dto';
import { SyncService } from './sync.service';

@Controller()
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Post('sync-insights')
  async triggerSync(@Body() body: TriggerSyncDto = {}) {
    const date = body.date ?? new Date().toISOString().slice(0, 10);
    return this.syncService.enqueue(date);
  }
}
