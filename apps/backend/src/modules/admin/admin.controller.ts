import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { GlobalCatalogService } from '../global-catalog/global-catalog.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly globalCatalogService: GlobalCatalogService) {}

  @Get('submissions')
  getPendingSubmissions(
    @Query('limit') limit = '20',
    @Query('offset') offset = '0',
  ) {
    return this.globalCatalogService.getPendingSubmissions(Number(limit), Number(offset));
  }

  @Post('submissions/:id/approve')
  approve(
    @CurrentUser() user: { userId: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.globalCatalogService.approveSubmission(id, user.userId);
  }

  @Post('submissions/:id/reject')
  reject(
    @CurrentUser() user: { userId: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body('reason') reason?: string,
  ) {
    return this.globalCatalogService.rejectSubmission(id, reason, user.userId);
  }

  @Delete('global-medications/:id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.globalCatalogService.removeFromGlobalCatalog(id);
  }
}
