import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './modules/health/health.module';
import { DrizzleModule } from './db/drizzle.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DrizzleModule,
    HealthModule,
    // Additional modules added in Phase 3+:
    // AuthModule, UsersModule, MedicationsModule,
    // SchedulesModule, RemindersModule, GlobalCatalogModule, AdminModule
  ],
})
export class AppModule {}
