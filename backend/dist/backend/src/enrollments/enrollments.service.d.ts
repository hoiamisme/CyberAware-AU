import { PrismaService } from '../prisma/prisma.service';
import { EnrollDto } from './dto/enroll.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';
export declare class EnrollmentsService {
    private prisma;
    constructor(prisma: PrismaService);
    enroll(userId: number, dto: EnrollDto): Promise<{
        course: {
            id: number;
            title: string;
            description: string;
        };
    } & {
        id: number;
        courseId: number;
        userId: number;
        progress: number;
        status: string;
        enrolledAt: Date;
    }>;
    findUserEnrollments(userId: number): Promise<({
        course: {
            id: number;
            title: string;
            description: string;
            createdAt: Date;
        };
    } & {
        id: number;
        courseId: number;
        userId: number;
        progress: number;
        status: string;
        enrolledAt: Date;
    })[]>;
    findCourseEnrollments(courseId: number): Promise<({
        user: {
            id: number;
            name: string;
            email: string;
        };
    } & {
        id: number;
        courseId: number;
        userId: number;
        progress: number;
        status: string;
        enrolledAt: Date;
    })[]>;
    updateProgress(userId: number, courseId: number, dto: UpdateProgressDto): Promise<{
        course: {
            id: number;
            title: string;
        };
    } & {
        id: number;
        courseId: number;
        userId: number;
        progress: number;
        status: string;
        enrolledAt: Date;
    }>;
    unenroll(userId: number, courseId: number): Promise<{
        id: number;
        courseId: number;
        userId: number;
        progress: number;
        status: string;
        enrolledAt: Date;
    }>;
}
