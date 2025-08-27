import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
export declare class CoursesService {
    private prisma;
    constructor(prisma: PrismaService);
    create(dto: CreateCourseDto): import(".prisma/client").Prisma.Prisma__CourseClient<{
        level: string;
        id: number;
        title: string;
        description: string;
        duration: string;
        createdAt: Date;
        updatedAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    getAllCourses(): Promise<({
        chapters: {
            id: number;
            title: string;
            createdAt: Date;
            updatedAt: Date;
            order: number;
            content: string;
            videoUrl: string | null;
            courseId: number;
        }[];
        quizzes: ({
            options: {
                id: number;
                order: number;
                text: string;
                quizId: number;
            }[];
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            courseId: number;
            question: string;
            answer: number;
        })[];
        _count: {
            chapters: number;
            quizzes: number;
            enrollments: number;
        };
    } & {
        level: string;
        id: number;
        title: string;
        description: string;
        duration: string;
        createdAt: Date;
        updatedAt: Date;
    })[]>;
    findAll(): import(".prisma/client").Prisma.PrismaPromise<{
        level: string;
        id: number;
        title: string;
        description: string;
        duration: string;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    findOne(id: number): Promise<{
        chapters: {
            id: number;
            title: string;
            createdAt: Date;
            updatedAt: Date;
            order: number;
            content: string;
            videoUrl: string | null;
            courseId: number;
        }[];
    } & {
        level: string;
        id: number;
        title: string;
        description: string;
        duration: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    update(id: number, dto: UpdateCourseDto): Promise<{
        level: string;
        id: number;
        title: string;
        description: string;
        duration: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    remove(id: number): Promise<{
        level: string;
        id: number;
        title: string;
        description: string;
        duration: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
