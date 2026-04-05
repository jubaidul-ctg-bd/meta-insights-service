import { Module } from '@nestjs/common';
import { MockMetaApiService } from './mock-meta-api.service';

@Module({
  providers: [MockMetaApiService],
  exports: [MockMetaApiService],
})
export class MetaModule {}
