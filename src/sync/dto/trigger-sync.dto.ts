import { IsDateString, IsOptional } from 'class-validator';

export class TriggerSyncDto {
  @IsOptional()
  @IsDateString()
  date?: string;
}
