import { CourseService } from './course.service';
export declare class CourseController {
    private readonly courseService;
    constructor(courseService: CourseService);
    create(createCourseDto: {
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
    update(id: string, updateCourseDto: Partial<{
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
