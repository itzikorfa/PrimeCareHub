import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { GlobalCatalogService } from './global-catalog.service';

@UseGuards(JwtAuthGuard)
@Controller('global-medications')
export class GlobalCatalogController {
  constructor(private readonly globalCatalogService: GlobalCatalogService) {}

  @Get()
  search(@Query('q') q = '', @Query('limit') limit = '20', @Query('offset') offset = '0') {
    return this.globalCatalogService.searchGlobalMedications(q, Number(limit), Number(offset));
  }

  @Post(':id/import')
  import(
    @CurrentUser() user: { userId: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.globalCatalogService.importGlobalMedication(id, user.userId);
  }
}
