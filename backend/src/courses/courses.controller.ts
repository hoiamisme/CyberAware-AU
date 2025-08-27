import { Controller, Get, Param } from '@nestjs/common';
import { CoursesService } from './courses.service';

@Controller('api/courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Get()
  async getAllCourses() {
    return this.coursesService.getAllCourses();
  }

  @Get(':id')
  async getCourseById(@Param('id') id: string) {
    return this.coursesService.getCourseById(parseInt(id));
  }

  @Get(':id/chapters')
  async getCourseChapters(@Param('id') id: string) {
    return this.coursesService.getCourseChapters(parseInt(id));
  }

  @Get(':id/quizzes')
  async getCourseQuizzes(@Param('id') id: string) {
    return this.coursesService.getCourseQuizzes(parseInt(id));
  }
}
