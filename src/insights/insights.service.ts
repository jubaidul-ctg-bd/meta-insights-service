import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetInsightsQueryDto } from './dto/get-insights-query.dto';
import { Insight } from './entities/insight.entity';

export type PersistableInsight = Pick<
  Insight,
  'campaignId' | 'impressions' | 'clicks' | 'spend' | 'date'
>;

@Injectable()
export class InsightsService {
  constructor(
    @InjectRepository(Insight)
    private readonly insightsRepository: Repository<Insight>,
  ) {}

  async upsertMany(items: PersistableInsight[]): Promise<void> {
    if (items.length === 0) {
      return;
    }

    await this.insightsRepository.upsert(items, ['campaignId', 'date']);
  }

  async findAll(query: GetInsightsQueryDto): Promise<Insight[]> {
    const qb = this.insightsRepository.createQueryBuilder('insight');

    if (query.campaignId) {
      qb.andWhere('insight.campaign_id = :campaignId', {
        campaignId: query.campaignId,
      });
    }

    if (query.dateFrom) {
      qb.andWhere('insight.date >= :dateFrom', { dateFrom: query.dateFrom });
    }

    if (query.dateTo) {
      qb.andWhere('insight.date <= :dateTo', { dateTo: query.dateTo });
    }

    qb.orderBy('insight.date', 'DESC')
      .addOrderBy('insight.campaign_id', 'ASC')
      .take(query.limit);

    return qb.getMany();
  }
}
