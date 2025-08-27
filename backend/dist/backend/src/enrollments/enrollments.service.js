"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnrollmentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let EnrollmentsService = class EnrollmentsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async enroll(userId, dto) {
        const course = await this.prisma.course.findUnique({
            where: { id: dto.courseId }
        });
        if (!course) {
            throw new common_1.NotFoundException('Course tidak ditemukan');
        }
        const existingEnrollment = await this.prisma.enrollment.findFirst({
            where: {
                userId,
                courseId: dto.courseId
            }
        });
        if (existingEnrollment) {
            throw new common_1.ConflictException('Anda sudah terdaftar di course ini');
        }
        return this.prisma.enrollment.create({
            data: {
                userId,
                courseId: dto.courseId,
                progress: 0,
                status: 'started',
            },
            include: {
                course: {
                    select: {
                        id: true,
                        title: true,
                        description: true,
                    }
                }
            }
        });
    }
    async findUserEnrollments(userId) {
        return this.prisma.enrollment.findMany({
            where: { userId },
            include: {
                course: {
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        createdAt: true,
                    }
                }
            },
            orderBy: { enrolledAt: 'desc' }
        });
    }
    async findCourseEnrollments(courseId) {
        return this.prisma.enrollment.findMany({
            where: { courseId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    }
                }
            },
            orderBy: { enrolledAt: 'desc' }
        });
    }
    async updateProgress(userId, courseId, dto) {
        const enrollment = await this.prisma.enrollment.findFirst({
            where: {
                userId,
                courseId
            }
        });
        if (!enrollment) {
            throw new common_1.NotFoundException('Enrollment tidak ditemukan');
        }
        return this.prisma.enrollment.update({
            where: { id: enrollment.id },
            data: {
                progress: dto.progress,
                status: dto.status,
            },
            include: {
                course: {
                    select: {
                        id: true,
                        title: true,
                    }
                }
            }
        });
    }
    async unenroll(userId, courseId) {
        const enrollment = await this.prisma.enrollment.findFirst({
            where: {
                userId,
                courseId
            }
        });
        if (!enrollment) {
            throw new common_1.NotFoundException('Enrollment tidak ditemukan');
        }
        return this.prisma.enrollment.delete({
            where: { id: enrollment.id }
        });
    }
};
exports.EnrollmentsService = EnrollmentsService;
exports.EnrollmentsService = EnrollmentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], EnrollmentsService);
//# sourceMappingURL=enrollments.service.js.map