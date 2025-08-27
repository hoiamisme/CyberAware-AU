import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CourseService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.course.findMany({
      include: {
        lessons: {
          orderBy: { order: 'asc' },
        },
        _count: {
          select: { enrollments: true },
        },
      },
    });
  }

  async findOne(id: number) {
    return this.prisma.course.findUnique({
      where: { id },
      include: {
        lessons: {
          orderBy: { order: 'asc' },
        },
        enrollments: true,
      },
    });
  }

  async create(data: {
    title: string;
    description: string;
  }) {
    return this.prisma.course.create({
      data: {
        title: data.title,
        description: data.description,
      },
    });
  }

  async update(id: number, data: Partial<{
    title: string;
    description: string;
  }>) {
    return this.prisma.course.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    return this.prisma.course.delete({
      where: { id },
    });
  }
}
