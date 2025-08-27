import { EnrollmentsService } from './enrollments.service';
import { EnrollDto } from './dto/enroll.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';
export declare class EnrollmentsController {
    private readonly enrollmentsService;
    constructor(enrollmentsService: EnrollmentsService);
    enroll(req: any, enrollDto: EnrollDto): Promise<{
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
    getMyEnrollments(req: any): Promise<({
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
    getCourseEnrollments(courseId: number): Promise<({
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
    updateProgress(req: any, courseId: number, updateProgressDto: UpdateProgressDto): Promise<{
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
    unenroll(req: any, courseId: number): Promise<{
        id: number;
        courseId: number;
        userId: number;
        progress: number;
        status: string;
        enrolledAt: Date;
    }>;
}
