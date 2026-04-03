import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { HealthModule } from './modules/health/health.module';
import { DrizzleModule } from './db/drizzle.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { MedicationsModule } from './modules/medications/medications.module';
import { GlobalCatalogModule } from './modules/global-catalog/global-catalog.module';
import { AdminModule } from './modules/admin/admin.module';
import { SchedulesModule } from './modules/schedules/schedules.module';
import { RemindersModule } from './modules/reminders/reminders.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    DrizzleModule,
    HealthModule,
    AuthModule,
    UsersModule,
    MedicationsModule,
    GlobalCatalogModule,
    AdminModule,
    SchedulesModule,
    RemindersModule,
  ],
})
export class AppModule {}
