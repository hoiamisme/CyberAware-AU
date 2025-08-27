import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Injectable()
export class CoursesService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateCourseDto) {
    return this.prisma.course.create({ data: dto });
  }

  // Method untuk frontend course catalog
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
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  findAll() {
    return this.prisma.course.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async findOne(id: number) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: { chapters: { orderBy: { order: 'asc' } } },
    });
    if (!course) throw new NotFoundException('Course tidak ditemukan');
    return course;
  }

  async update(id: number, dto: UpdateCourseDto) {
    await this.findOne(id);
    return this.prisma.course.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.course.delete({ where: { id } });
  }
}
