import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, HttpCode, HttpStatus, UseGuards,
} from '@nestjs/common';
import {
  IsString, IsEnum, IsOptional, IsInt, Min, Max,
  IsArray, IsNumber, IsBoolean,
} from 'class-validator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { MedicationsService } from './medications.service';

class CreateMedicationBodyDto {
  @IsString() name!: string;
  @IsEnum(['pill', 'injection', 'liquid', 'other']) type!: string;
  @IsOptional() @IsEnum(['round', 'oval', 'capsule', 'tablet', 'other']) shape?: string;
  @IsString() color!: string;
  @IsString() sizeLabel!: string;
  @IsOptional() @IsInt() @Min(1) @Max(99) unitsPerDose?: number;
  @IsOptional() @IsArray() @IsString({ each: true }) constraints?: string[];
  @IsOptional() @IsInt() @Min(1) @Max(72) noEatHoursAfter?: number;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsBoolean() shareWithCommunity?: boolean;
}

class UpdateMedicationBodyDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsEnum(['pill', 'injection', 'liquid', 'other']) type?: string;
  @IsOptional() @IsEnum(['round', 'oval', 'capsule', 'tablet', 'other']) shape?: string;
  @IsOptional() @IsString() color?: string;
  @IsOptional() @IsString() sizeLabel?: string;
  @IsOptional() @IsInt() @Min(1) @Max(99) unitsPerDose?: number;
  @IsOptional() @IsArray() @IsString({ each: true }) constraints?: string[];
  @IsOptional() @IsNumber() noEatHoursAfter?: number;
  @IsOptional() @IsString() notes?: string;
}

@Controller('medications')
@UseGuards(JwtAuthGuard)
export class MedicationsController {
  constructor(private readonly medicationsService: MedicationsService) {}

  @Get()
  findAll(@CurrentUser() user: { userId: string }) {
    return this.medicationsService.findAll(user.userId);
  }

  @Post()
  create(@CurrentUser() user: { userId: string }, @Body() body: CreateMedicationBodyDto) {
    return this.medicationsService.create(user.userId, body as any);
  }

  @Get(':id')
  findOne(@CurrentUser() user: { userId: string }, @Param('id') id: string) {
    return this.medicationsService.findOne(user.userId, id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: { userId: string },
    @Param('id') id: string,
    @Body() body: UpdateMedicationBodyDto,
  ) {
    return this.medicationsService.update(user.userId, id, body as any);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@CurrentUser() user: { userId: string }, @Param('id') id: string) {
    return this.medicationsService.delete(user.userId, id);
  }

  @Post(':id/submit-global')
  submitGlobal(@CurrentUser() user: { userId: string }, @Param('id') id: string) {
    return this.medicationsService.submitGlobal(user.userId, id);
  }

  @Delete(':id/withdraw-global')
  @HttpCode(HttpStatus.NO_CONTENT)
  withdrawGlobal(@CurrentUser() user: { userId: string }, @Param('id') id: string) {
    return this.medicationsService.withdrawGlobal(user.userId, id);
  }
}
