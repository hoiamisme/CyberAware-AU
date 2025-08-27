import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
export declare class CoursesController {
    private courses;
    constructor(courses: CoursesService);
    create(dto: CreateCourseDto): import(".prisma/client").Prisma.Prisma__CourseClient<{
        level: string;
        id: number;
        title: string;
        description: string;
        duration: string;
        createdAt: Date;
        updatedAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    findAll(): import(".prisma/client").Prisma.PrismaPromise<{
        level: string;
        id: number;
        title: string;
        description: string;
        duration: string;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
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
    findOne(id: string): Promise<{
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
    update(id: string, dto: UpdateCourseDto): Promise<{
        level: string;
        id: number;
        title: string;
        description: string;
        duration: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    remove(id: string): Promise<{
        level: string;
        id: number;
        title: string;
        description: string;
        duration: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
