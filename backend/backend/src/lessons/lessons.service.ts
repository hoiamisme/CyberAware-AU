import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';

@Injectable()
export class LessonsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateLessonDto) {
    // pastikan course ada
    const course = await this.prisma.course.findUnique({ where: { id: dto.courseId } });
    if (!course) throw new NotFoundException('Course tidak ditemukan');

    return this.prisma.chapter.create({
      data: {
        courseId: dto.courseId,
        title: dto.title,
        content: dto.content,
        videoUrl: dto.videoUrl,
        order: dto.order ?? 0,
      },
    });
  }

  listByCourse(courseId: number) {
    return this.prisma.chapter.findMany({
      where: { courseId },
      orderBy: { order: 'asc' },
    });
  }

  async update(id: number, dto: UpdateLessonDto) {
    const exists = await this.prisma.chapter.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Chapter tidak ditemukan');
    return this.prisma.chapter.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    const exists = await this.prisma.chapter.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Chapter tidak ditemukan');
    return this.prisma.chapter.delete({ where: { id } });
  }
}
