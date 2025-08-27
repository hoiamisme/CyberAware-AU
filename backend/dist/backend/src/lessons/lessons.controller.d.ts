import { LessonsService } from './lessons.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
export declare class LessonsController {
    private lessons;
    constructor(lessons: LessonsService);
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
    listByCourse(courseId: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: number;
        title: string;
        createdAt: Date;
        updatedAt: Date;
        order: number;
        content: string;
        videoUrl: string | null;
        courseId: number;
    }[]>;
    update(id: string, dto: UpdateLessonDto): Promise<{
        id: number;
        title: string;
        createdAt: Date;
        updatedAt: Date;
        order: number;
        content: string;
        videoUrl: string | null;
        courseId: number;
    }>;
    remove(id: string): Promise<{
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
