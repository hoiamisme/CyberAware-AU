import { IsOptional, IsEnum, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum ProgressStatus {
  STARTED = 'started',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

export class UpdateProgressDto {
  @ApiProperty({ 
    description: 'Progress percentage (0-100)',
    minimum: 0,
    maximum: 100,
    required: false
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  progress?: number;

  @ApiProperty({ 
    description: 'Status progress enrollment',
    enum: ProgressStatus,
    required: false
  })
  @IsOptional()
  @IsEnum(ProgressStatus)
  status?: ProgressStatus;
}
