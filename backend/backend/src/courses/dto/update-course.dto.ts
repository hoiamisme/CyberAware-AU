import { IsBoolean, IsOptional, IsString, Length } from 'class-validator';

export class UpdateCourseDto {
  @IsOptional() @IsString() @Length(3, 120)
  title?: string;

  @IsOptional() @IsString()
  description?: string;

  @IsOptional() @IsString()
  level?: string;

  @IsOptional() @IsBoolean()
  active?: boolean;
}
