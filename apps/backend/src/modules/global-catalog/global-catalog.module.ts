import { Module } from '@nestjs/common';
import { GlobalCatalogService } from './global-catalog.service';
import { GlobalCatalogController } from './global-catalog.controller';

@Module({
  providers: [GlobalCatalogService],
  controllers: [GlobalCatalogController],
  exports: [GlobalCatalogService],
})
export class GlobalCatalogModule {}
