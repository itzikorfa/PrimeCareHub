import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';

class RegisterBodyDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(8) password!: string;
  @IsOptional() @IsString() timezone?: string;
  @IsOptional() @IsString() language?: string;
}

class LoginBodyDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(1) password!: string;
}

class ForgotPasswordBodyDto {
  @IsEmail() email!: string;
}

class ResetPasswordBodyDto {
  @IsString() token!: string;
  @IsString() @MinLength(8) password!: string;
}

class RefreshBodyDto {
  @IsOptional() @IsString() refreshToken?: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() body: RegisterBodyDto) {
    return this.authService.register({
      email: body.email,
      password: body.password,
      timezone: body.timezone ?? 'UTC',
      language: body.language ?? 'en',
    });
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async login(@Body() body: LoginBodyDto) {
    return this.authService.login(body);
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard('jwt-access'))
  async logout(@CurrentUser() user: { userId: string }) {
    await this.authService.logout(user.userId);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard('jwt-refresh'))
  async refresh(@CurrentUser() user: { userId: string; rawToken: string }) {
    return this.authService.refresh(user.userId, user.rawToken);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async forgotPassword(@Body() body: ForgotPasswordBodyDto) {
    await this.authService.forgotPassword(body.email);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  async resetPassword(@Body() body: ResetPasswordBodyDto) {
    await this.authService.resetPassword(body.token, body.password);
  }
}
