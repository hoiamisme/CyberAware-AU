import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateLessonDto {
  @IsInt() 
  courseId: number;
  
  @IsString() 
  title: string;
  
  @IsString()
  content: string;
  
  @IsOptional() 
  @IsString() 
  videoUrl?: string;
  
  @IsOptional() 
  @IsInt() 
  @Min(0) 
  order?: number;
}
