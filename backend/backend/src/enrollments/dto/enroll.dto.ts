import { IsInt } from 'class-validator';
export class EnrollDto {
  @IsInt()
  courseId: number;
}
