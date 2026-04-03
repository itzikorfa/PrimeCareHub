import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { GlobalCatalogModule } from '../global-catalog/global-catalog.module';

@Module({
  imports: [GlobalCatalogModule],
  controllers: [AdminController],
})
export class AdminModule {}
