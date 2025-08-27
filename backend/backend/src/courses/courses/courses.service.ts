import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CoursesService {
  constructor(private prisma: PrismaService) {}

  async getAllCourses() {
    return this.prisma.course.findMany({
      include: {
        chapters: {
          orderBy: { order: 'asc' }
        },
        quizzes: {
          include: {
            options: {
              orderBy: { order: 'asc' }
            }
          }
        },
        _count: {
          select: {
            chapters: true,
            quizzes: true,
            enrollments: true
          }
        }
      }
    });
  }

  async getCourseById(id: number) {
    return this.prisma.course.findUnique({
      where: { id },
      include: {
        chapters: {
          orderBy: { order: 'asc' }
        },
        quizzes: {
          include: {
            options: {
              orderBy: { order: 'asc' }
            }
          }
        },
        enrollments: true,
        certificates: true
      }
    });
  }

  async getCourseChapters(courseId: number) {
    return this.prisma.chapter.findMany({
      where: { courseId },
      orderBy: { order: 'asc' }
    });
  }

  async getCourseQuizzes(courseId: number) {
    return this.prisma.quiz.findMany({
      where: { courseId },
      include: {
        options: {
          orderBy: { order: 'asc' }
        }
      }
    });
  }
}
