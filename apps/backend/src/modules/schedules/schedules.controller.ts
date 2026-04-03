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
@Controller('medications/:medicationId/schedules')
export class SchedulesController {
  constructor(private readonly schedulesService: SchedulesService) {}

  @Get()
  findAll(
    @CurrentUser() user: { userId: string },
    @Param('medicationId', ParseUUIDPipe) medicationId: string,
  ) {
    return this.schedulesService.findAllForMedication(user.userId, medicationId);
  }

  @Post()
  create(
    @CurrentUser() user: { userId: string },
    @Param('medicationId', ParseUUIDPipe) medicationId: string,
    @Body(new ZodValidationPipe(CreateScheduleSchema)) dto: CreateScheduleDto,
  ) {
    return this.schedulesService.create(user.userId, medicationId, dto);
  }

  @Patch(':scheduleId')
  update(
    @CurrentUser() user: { userId: string },
    @Param('medicationId', ParseUUIDPipe) medicationId: string,
    @Param('scheduleId', ParseUUIDPipe) scheduleId: string,
    @Body(new ZodValidationPipe(UpdateScheduleSchema)) dto: UpdateScheduleDto,
  ) {
    return this.schedulesService.update(user.userId, medicationId, scheduleId, dto);
  }

  @Delete(':scheduleId')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(
    @CurrentUser() user: { userId: string },
    @Param('medicationId', ParseUUIDPipe) medicationId: string,
    @Param('scheduleId', ParseUUIDPipe) scheduleId: string,
  ) {
    return this.schedulesService.delete(user.userId, medicationId, scheduleId);
  }
}
