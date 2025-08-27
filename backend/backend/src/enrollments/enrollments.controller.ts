import { 
  Controller, 
  Get, 
  Post, 
  Patch, 
  Delete, 
  Body, 
  Param, 
  UseGuards, 
  Req,
  ParseIntPipe 
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { EnrollmentsService } from './enrollments.service';
import { EnrollDto } from './dto/enroll.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('enrollments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('enrollments')
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Post()
  @ApiOperation({ summary: 'Enroll ke course' })
  @ApiResponse({ status: 201, description: 'Berhasil enroll ke course' })
  @ApiResponse({ status: 404, description: 'Course tidak ditemukan' })
  @ApiResponse({ status: 409, description: 'Sudah terdaftar di course ini' })
  enroll(@Req() req: any, @Body() enrollDto: EnrollDto) {
    return this.enrollmentsService.enroll(req.user.userId, enrollDto);
  }

  @Get('my-courses')
  @ApiOperation({ summary: 'Lihat semua course yang sudah di-enroll' })
  @ApiResponse({ status: 200, description: 'List course yang sudah di-enroll' })
  getMyEnrollments(@Req() req: any) {
    return this.enrollmentsService.findUserEnrollments(req.user.userId);
  }

  @Get('course/:courseId')
  @ApiOperation({ summary: 'Lihat semua enrollment di suatu course (admin)' })
  @ApiResponse({ status: 200, description: 'List enrollment di course' })
  getCourseEnrollments(@Param('courseId', ParseIntPipe) courseId: number) {
    return this.enrollmentsService.findCourseEnrollments(courseId);
  }

  @Patch('course/:courseId/progress')
  @ApiOperation({ summary: 'Update progress course' })
  @ApiResponse({ status: 200, description: 'Progress berhasil diupdate' })
  @ApiResponse({ status: 404, description: 'Enrollment tidak ditemukan' })
  updateProgress(
    @Req() req: any,
    @Param('courseId', ParseIntPipe) courseId: number,
    @Body() updateProgressDto: UpdateProgressDto
  ) {
    return this.enrollmentsService.updateProgress(req.user.userId, courseId, updateProgressDto);
  }

  @Delete('course/:courseId')
  @ApiOperation({ summary: 'Unenroll dari course' })
  @ApiResponse({ status: 200, description: 'Berhasil unenroll' })
  @ApiResponse({ status: 404, description: 'Enrollment tidak ditemukan' })
  unenroll(
    @Req() req: any,
    @Param('courseId', ParseIntPipe) courseId: number
  ) {
    return this.enrollmentsService.unenroll(req.user.userId, courseId);
  }
}
