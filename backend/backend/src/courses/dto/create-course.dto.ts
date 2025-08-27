import { IsString, Length } from 'class-validator';

export class CreateCourseDto {
  @IsString() 
  @Length(3, 120)
  title: string;

  @IsString()
  description: string;
}
