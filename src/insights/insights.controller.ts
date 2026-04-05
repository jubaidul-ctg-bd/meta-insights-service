import { Controller, Get, Query } from '@nestjs/common';
import { GetInsightsQueryDto } from './dto/get-insights-query.dto';
import { InsightsService } from './insights.service';

@Controller('insights')
export class InsightsController {
  constructor(private readonly insightsService: InsightsService) {}

  @Get()
  async getInsights(@Query() query: GetInsightsQueryDto) {
    const data = await this.insightsService.findAll(query);
    return { count: data.length, data };
  }
}
