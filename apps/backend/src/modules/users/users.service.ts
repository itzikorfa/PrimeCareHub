import { Injectable, NotFoundException } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DRIZZLE, DrizzleDb } from '../../db/drizzle.module';
import { users } from '../../db/schema';
import type { UpdateProfileDto } from '@primecarehuib/shared';

@Injectable()
export class UsersService {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDb) {}

  async findByEmail(email: string) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return user ?? null;
  }

  async findById(id: string) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return user ?? null;
  }

  async create(dto: { email: string; passwordHash: string; timezone?: string; language?: string }) {
    const [user] = await this.db
      .insert(users)
      .values({
        email: dto.email,
        passwordHash: dto.passwordHash,
        timezone: dto.timezone ?? 'UTC',
        language: dto.language ?? 'en',
      })
      .returning();
    return user;
  }

  async updateRefreshToken(userId: string, hash: string | null, expiresAt: Date | null) {
    await this.db
      .update(users)
      .set({ refreshTokenHash: hash, refreshTokenExpiresAt: expiresAt, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  async clearRefreshToken(userId: string) {
    await this.updateRefreshToken(userId, null, null);
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const [updated] = await this.db
      .update(users)
      .set({ ...dto, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    if (!updated) throw new NotFoundException('User not found');
    return updated;
  }
}
