import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PimpinanService {
  constructor(private prisma: PrismaService) {}

  async getStatistics() {
    // Total users (exclude admin and pimpinan)
    const totalUsers = await this.prisma.user.count({
      where: {
        role: {
          notIn: ['admin', 'pimpinan'],
        },
      },
    });

    // Total courses
    const totalCourses = await this.prisma.course.count();

    // Total certificates issued
    const totalCertificates = await this.prisma.certificate.count();

    // Get all enrollments to calculate completion rate
    const enrollments = await this.prisma.enrollment.findMany();
    const completedEnrollments = enrollments.filter(e => e.status === 'completed').length;
    const completionRate = enrollments.length > 0 
      ? Math.round((completedEnrollments / enrollments.length) * 100) 
      : 0;

    // Active users in last 30 days (users who enrolled in courses)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const activeUsers = await this.prisma.enrollment.groupBy({
      by: ['userId'],
      where: {
        enrolledAt: {
          gte: thirtyDaysAgo,
        },
      },
    });

    // Course statistics with enrollment counts
    const courses = await this.prisma.course.findMany({
      include: {
        enrollments: true,
        certificates: true,
      },
    });

    const courseStats = courses.map(course => {
      const completedCount = course.enrollments.filter(e => e.status === 'completed').length;
      const enrollmentCount = course.enrollments.length;
      const completionRate = enrollmentCount > 0 
        ? Math.round((completedCount / enrollmentCount) * 100) 
        : 0;

      return {
        id: course.id,
        title: course.title,
        level: course.level,
        enrollmentCount,
        completedCount,
        completionRate,
        certificateCount: course.certificates.length,
      };
    });

    // Recent activity (last 10 certificates)
    const recentCertificates = await this.prisma.certificate.findMany({
      take: 10,
      orderBy: {
        issuedAt: 'desc',
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            rank: true,
            unit: true,
          },
        },
        course: {
          select: {
            title: true,
          },
        },
      },
    });

    const recentActivity = recentCertificates.map(cert => ({
      userName: cert.user.name,
      userEmail: cert.user.email,
      userRank: cert.user.rank,
      userUnit: cert.user.unit,
      courseTitle: cert.course.title,
      issuedAt: cert.issuedAt,
    }));

    return {
      summary: {
        totalUsers,
        totalCourses,
        totalCertificates,
        completionRate,
        activeUsers: activeUsers.length,
      },
      courseStats,
      recentActivity,
    };
  }

  async exportReport() {
    // Get the same statistics for export
    const stats = await this.getStatistics();
    
    return {
      exportedAt: new Date().toISOString(),
      data: stats,
    };
  }
}
