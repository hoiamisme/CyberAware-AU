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
exports.LessonsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let LessonsService = class LessonsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto) {
        var _a;
        const course = await this.prisma.course.findUnique({ where: { id: dto.courseId } });
        if (!course)
            throw new common_1.NotFoundException('Course tidak ditemukan');
        return this.prisma.chapter.create({
            data: {
                courseId: dto.courseId,
                title: dto.title,
                content: dto.content,
                videoUrl: dto.videoUrl,
                order: (_a = dto.order) !== null && _a !== void 0 ? _a : 0,
            },
        });
    }
    listByCourse(courseId) {
        return this.prisma.chapter.findMany({
            where: { courseId },
            orderBy: { order: 'asc' },
        });
    }
    async update(id, dto) {
        const exists = await this.prisma.chapter.findUnique({ where: { id } });
        if (!exists)
            throw new common_1.NotFoundException('Chapter tidak ditemukan');
        return this.prisma.chapter.update({ where: { id }, data: dto });
    }
    async remove(id) {
        const exists = await this.prisma.chapter.findUnique({ where: { id } });
        if (!exists)
            throw new common_1.NotFoundException('Chapter tidak ditemukan');
        return this.prisma.chapter.delete({ where: { id } });
    }
};
exports.LessonsService = LessonsService;
exports.LessonsService = LessonsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LessonsService);
//# sourceMappingURL=lessons.service.js.map