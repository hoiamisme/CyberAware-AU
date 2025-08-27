import { PrismaService } from '../prisma/prisma.service';
export declare class CourseService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<({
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
        _count: {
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
        enrollments: {
            id: number;
            courseId: number;
            userId: number;
            progress: number;
            status: string;
            enrolledAt: Date;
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
    create(data: {
        title: string;
        description: string;
    }): Promise<{
        level: string;
        id: number;
        title: string;
        description: string;
        duration: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    update(id: number, data: Partial<{
        title: string;
        description: string;
    }>): Promise<{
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
