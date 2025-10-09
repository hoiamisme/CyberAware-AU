import { Controller, Get, UseGuards } from '@nestjs/common';
import { PimpinanService } from './pimpinan.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('pimpinan')
@Controller('pimpinan')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PimpinanController {
  constructor(private pimpinanService: PimpinanService) {}

  @Get('statistics')
  async getStatistics() {
    return this.pimpinanService.getStatistics();
  }

  @Get('export-report')
  async exportReport() {
    return this.pimpinanService.exportReport();
  }
}
