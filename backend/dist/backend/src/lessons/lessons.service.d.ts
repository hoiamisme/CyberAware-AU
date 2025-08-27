import { PrismaService } from '../prisma/prisma.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
export declare class LessonsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(dto: CreateLessonDto): Promise<{
        id: number;
        title: string;
        createdAt: Date;
        updatedAt: Date;
        order: number;
        content: string;
        videoUrl: string | null;
        courseId: number;
    }>;
    listByCourse(courseId: number): import(".prisma/client").Prisma.PrismaPromise<{
        id: number;
        title: string;
        createdAt: Date;
        updatedAt: Date;
        order: number;
        content: string;
        videoUrl: string | null;
        courseId: number;
    }[]>;
    update(id: number, dto: UpdateLessonDto): Promise<{
        id: number;
        title: string;
        createdAt: Date;
        updatedAt: Date;
        order: number;
        content: string;
        videoUrl: string | null;
        courseId: number;
    }>;
    remove(id: number): Promise<{
        id: number;
        title: string;
        createdAt: Date;
        updatedAt: Date;
        order: number;
        content: string;
        videoUrl: string | null;
        courseId: number;
    }>;
}
