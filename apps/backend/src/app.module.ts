import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { HealthModule } from './modules/health/health.module';
import { DrizzleModule } from './db/drizzle.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    DrizzleModule,
    HealthModule,
    AuthModule,
    UsersModule,
    // Added in Phase 4+: MedicationsModule, SchedulesModule, RemindersModule, GlobalCatalogModule, AdminModule
  ],
})
export class AppModule {}
