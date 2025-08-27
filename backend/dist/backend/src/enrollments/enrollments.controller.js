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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnrollmentsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const enrollments_service_1 = require("./enrollments.service");
const enroll_dto_1 = require("./dto/enroll.dto");
const update_progress_dto_1 = require("./dto/update-progress.dto");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let EnrollmentsController = class EnrollmentsController {
    constructor(enrollmentsService) {
        this.enrollmentsService = enrollmentsService;
    }
    enroll(req, enrollDto) {
        return this.enrollmentsService.enroll(req.user.userId, enrollDto);
    }
    getMyEnrollments(req) {
        return this.enrollmentsService.findUserEnrollments(req.user.userId);
    }
    getCourseEnrollments(courseId) {
        return this.enrollmentsService.findCourseEnrollments(courseId);
    }
    updateProgress(req, courseId, updateProgressDto) {
        return this.enrollmentsService.updateProgress(req.user.userId, courseId, updateProgressDto);
    }
    unenroll(req, courseId) {
        return this.enrollmentsService.unenroll(req.user.userId, courseId);
    }
};
exports.EnrollmentsController = EnrollmentsController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Enroll ke course' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Berhasil enroll ke course' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Course tidak ditemukan' }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'Sudah terdaftar di course ini' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, enroll_dto_1.EnrollDto]),
    __metadata("design:returntype", void 0)
], EnrollmentsController.prototype, "enroll", null);
__decorate([
    (0, common_1.Get)('my-courses'),
    (0, swagger_1.ApiOperation)({ summary: 'Lihat semua course yang sudah di-enroll' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List course yang sudah di-enroll' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], EnrollmentsController.prototype, "getMyEnrollments", null);
__decorate([
    (0, common_1.Get)('course/:courseId'),
    (0, swagger_1.ApiOperation)({ summary: 'Lihat semua enrollment di suatu course (admin)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List enrollment di course' }),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], EnrollmentsController.prototype, "getCourseEnrollments", null);
__decorate([
    (0, common_1.Patch)('course/:courseId/progress'),
    (0, swagger_1.ApiOperation)({ summary: 'Update progress course' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Progress berhasil diupdate' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Enrollment tidak ditemukan' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, update_progress_dto_1.UpdateProgressDto]),
    __metadata("design:returntype", void 0)
], EnrollmentsController.prototype, "updateProgress", null);
__decorate([
    (0, common_1.Delete)('course/:courseId'),
    (0, swagger_1.ApiOperation)({ summary: 'Unenroll dari course' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Berhasil unenroll' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Enrollment tidak ditemukan' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('courseId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], EnrollmentsController.prototype, "unenroll", null);
exports.EnrollmentsController = EnrollmentsController = __decorate([
    (0, swagger_1.ApiTags)('enrollments'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('enrollments'),
    __metadata("design:paramtypes", [enrollments_service_1.EnrollmentsService])
], EnrollmentsController);
//# sourceMappingURL=enrollments.controller.js.map