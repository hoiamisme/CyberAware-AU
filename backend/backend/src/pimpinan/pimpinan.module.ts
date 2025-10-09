import { Module } from '@nestjs/common';
import { PimpinanController } from './pimpinan.controller';
import { PimpinanService } from './pimpinan.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [PimpinanController],
  providers: [PimpinanService],
})
export class PimpinanModule {}
