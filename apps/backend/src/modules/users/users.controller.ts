import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UsersService } from './users.service';

class UpdateProfileBodyDto {
  @IsOptional() @IsString() timezone?: string;
  @IsOptional() @IsString() language?: string;
  @IsOptional() @IsBoolean() emailNotifications?: boolean;
}

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async getMe(@CurrentUser() user: { userId: string }) {
    const found = await this.usersService.findById(user.userId);
    if (!found) return null;
    const { passwordHash: _, refreshTokenHash: __, refreshTokenExpiresAt: ___, ...safe } = found;
    return safe;
  }

  @Patch('me')
  async updateMe(
    @CurrentUser() user: { userId: string },
    @Body() body: UpdateProfileBodyDto,
  ) {
    const updated = await this.usersService.updateProfile(user.userId, body);
    const { passwordHash: _, refreshTokenHash: __, refreshTokenExpiresAt: ___, ...safe } = updated;
    return safe;
  }
}
