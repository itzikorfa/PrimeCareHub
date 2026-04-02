import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './modules/health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    HealthModule,
    // Additional modules added in Phase 2+:
    // DrizzleModule, AuthModule, UsersModule, MedicationsModule,
    // SchedulesModule, RemindersModule, GlobalCatalogModule, AdminModule
  ],
})
export class AppModule {}
