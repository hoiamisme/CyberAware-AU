import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EnrollDto } from './dto/enroll.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';

@Injectable()
export class EnrollmentsService {
  constructor(private prisma: PrismaService) {}

  async enroll(userId: number, dto: EnrollDto) {
    // Cek apakah course ada
    const course = await this.prisma.course.findUnique({ 
      where: { id: dto.courseId } 
    });
    if (!course) {
      throw new NotFoundException('Course tidak ditemukan');
    }

    // Cek apakah user sudah enroll
    const existingEnrollment = await this.prisma.enrollment.findFirst({
      where: { 
        userId,
        courseId: dto.courseId 
      }
    });
    if (existingEnrollment) {
      throw new ConflictException('Anda sudah terdaftar di course ini');
    }

    return this.prisma.enrollment.create({
      data: {
        userId,
        courseId: dto.courseId,
        progress: 0,
        status: 'started',
      },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            description: true,
          }
        }
      }
    });
  }

  async findUserEnrollments(userId: number) {
    return this.prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            description: true,
            createdAt: true,
          }
        }
      },
      orderBy: { enrolledAt: 'desc' }
    });
  }

  async findCourseEnrollments(courseId: number) {
    return this.prisma.enrollment.findMany({
      where: { courseId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          }
        }
      },
      orderBy: { enrolledAt: 'desc' }
    });
  }

  async updateProgress(userId: number, courseId: number, dto: UpdateProgressDto) {
    const enrollment = await this.prisma.enrollment.findFirst({
      where: { 
        userId,
        courseId 
      }
    });

    if (!enrollment) {
      throw new NotFoundException('Enrollment tidak ditemukan');
    }

    return this.prisma.enrollment.update({
      where: { id: enrollment.id },
      data: {
        progress: dto.progress,
        status: dto.status,
      },
      include: {
        course: {
          select: {
            id: true,
            title: true,
          }
        }
      }
    });
  }

  async unenroll(userId: number, courseId: number) {
    const enrollment = await this.prisma.enrollment.findFirst({
      where: { 
        userId,
        courseId 
      }
    });

    if (!enrollment) {
      throw new NotFoundException('Enrollment tidak ditemukan');
    }

    return this.prisma.enrollment.delete({
      where: { id: enrollment.id }
    });
  }
}
