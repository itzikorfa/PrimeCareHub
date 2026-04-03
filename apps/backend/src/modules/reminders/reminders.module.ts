import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { RemindersService } from './reminders.service';
import { RemindersController } from './reminders.controller';
import { RemindersWorker } from './reminders.worker';

@Module({
  imports: [ScheduleModule.forRoot()],
  providers: [RemindersService, RemindersWorker],
  controllers: [RemindersController],
})
export class RemindersModule {}
