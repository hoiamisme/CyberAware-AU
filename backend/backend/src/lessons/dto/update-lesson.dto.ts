import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class UpdateLessonDto {
  @IsOptional() @IsInt() @Min(1) order?: number;
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() contentType?: string;
  @IsOptional() @IsString() contentUrl?: string;
  @IsOptional() @IsString() content?: string;
  @IsOptional() @IsInt() @Min(1) durationMin?: number;
}
