import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SchedulesService } from './schedules.service';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { CreateScheduleSchema, UpdateScheduleSchema } from '@primecarehuib/shared';
import type { CreateScheduleDto, UpdateScheduleDto } from '@primecarehuib/shared';

@UseGuards(JwtAuthGuard)
@Controller()
export class SchedulesController {
  constructor(private readonly schedulesService: SchedulesService) {}

  // ── Today's doses (flat view across all medications) ─────────────────────
  @Get('schedules/today')
  getTodayDoses(@CurrentUser() user: { userId: string }) {
    return this.schedulesService.getTodayDoses(user.userId);
  }

  // ── Per-medication schedule CRUD ─────────────────────────────────────────
  @Get('medications/:medicationId/schedules')
  findAll(
    @CurrentUser() user: { userId: string },
    @Param('medicationId', ParseUUIDPipe) medicationId: string,
  ) {
    return this.schedulesService.findAllForMedication(user.userId, medicationId);
  }

  @Post('medications/:medicationId/schedules')
  create(
    @CurrentUser() user: { userId: string },
    @Param('medicationId', ParseUUIDPipe) medicationId: string,
    @Body(new ZodValidationPipe(CreateScheduleSchema)) dto: CreateScheduleDto,
  ) {
    return this.schedulesService.create(user.userId, medicationId, dto);
  }

  @Patch('medications/:medicationId/schedules/:scheduleId')
  update(
    @CurrentUser() user: { userId: string },
    @Param('medicationId', ParseUUIDPipe) medicationId: string,
    @Param('scheduleId', ParseUUIDPipe) scheduleId: string,
    @Body(new ZodValidationPipe(UpdateScheduleSchema)) dto: UpdateScheduleDto,
  ) {
    return this.schedulesService.update(user.userId, medicationId, scheduleId, dto);
  }

  @Delete('medications/:medicationId/schedules/:scheduleId')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(
    @CurrentUser() user: { userId: string },
    @Param('medicationId', ParseUUIDPipe) medicationId: string,
    @Param('scheduleId', ParseUUIDPipe) scheduleId: string,
  ) {
    return this.schedulesService.delete(user.userId, medicationId, scheduleId);
  }
}
