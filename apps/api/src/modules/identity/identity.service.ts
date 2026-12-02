import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { randomInt, randomBytes, createHash } from 'crypto';
import { eq, sql, and, isNull } from 'drizzle-orm';

import { RequestCodeDto } from './dto/request-code.dto.js';

import { OtpChallengeSchema } from './schemas/otp_challenges.schema.js';
import { UsersSchema } from './schemas/users.schema.js';
import { DeviceSchema } from './schemas/devices.schema.js';
import { SessionSchema } from './schemas/sessions.schema.js';

import { SmsService } from './services/sms.service.js';

@Injectable()
export class IdentityService {
  constructor(
    @InjectDrizzle()
    private readonly db: NodePgDatabase,
    private readonly sender: SmsService,
  ) {}

  // TEST: временная заглушка
  private hashOtp(code: string): string {
    return code;
  }

  private compareOtp(code: string, codeHash: string): boolean {
    return code === codeHash;
  }

  private generateUsername(id: string): string {
    return 'user_' + id.replace(/-/g, '').slice(0, 20);
  }

  private hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  // TEST: временная заглушка JWT
  private jwtService = {
    signAsync({
      sub,
      sessionId,
      deviceId,
    }: {
      sub: string;
      sessionId: string;
      deviceId: string;
    }): string {
      return `${sub}-${sessionId}-${deviceId}`;
    },
  };

  // POST /identity/request-code

  async requestCode(dto: RequestCodeDto) {
    const { phoneE164 } = dto;

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    const code = randomInt(100000, 1000000).toString();
    const codeHash = this.hashOtp(code);

    const [challenge] = await this.db
      .insert(OtpChallengeSchema)
      .values({
        phoneE164,
        codeHash,
        purpose: 'AUTH',
        expiresAt,
      })
      .returning();

    await this.sender.sendCode(phoneE164, code);

    return {
      challengeId: challenge.id,
      expiresAt: challenge.expiresAt,
    };
  }

  // POST /identity/resend-code

  async resendCode(dto: { challengeId: string }) {
    const [challenge] = await this.db
      .select()
      .from(OtpChallengeSchema)
      .where(eq(OtpChallengeSchema.id, dto.challengeId))
      .limit(1);

    if (!challenge || challenge.consumedAt || challenge.purpose !== 'AUTH') {
      throw new UnauthorizedException('Invalid challenge');
    }

    // Делаем старый код недействительным
    await this.db
      .update(OtpChallengeSchema)
      .set({
        expiresAt: new Date(),
      })
      .where(eq(OtpChallengeSchema.id, challenge.id));

    // Создаём новый запрос подтверждения
    return this.requestCode({
      phoneE164: challenge.phoneE164,
    });
  }

  // POST /identity/verify-code

  async verifyCode(dto: {
    challengeId: string;
    code: string;
    appVersion: string;
    device: {
      name: string;
      type: string;
      platform: string;
      identityKeyFingerprint: string;
    };
  }) {
    const { challengeId, code } = dto;

    // 1. Проверяем OTP

    const [challenge] = await this.db
      .select()
      .from(OtpChallengeSchema)
      .where(eq(OtpChallengeSchema.id, challengeId))
      .limit(1);

    if (!challenge) {
      throw new UnauthorizedException('Invalid challenge');
    }

    if (challenge.purpose !== 'AUTH') {
      throw new UnauthorizedException('Invalid challenge');
    }

    if (challenge.expiresAt <= new Date()) {
      throw new UnauthorizedException('Code expired');
    }

    if (challenge.consumedAt) {
      throw new UnauthorizedException('Code already used');
    }

    if (challenge.attempts >= 5) {
      throw new UnauthorizedException('Too many attempts');
    }

    if (!this.compareOtp(code, challenge.codeHash)) {
      await this.db
        .update(OtpChallengeSchema)
        .set({
          attempts: sql`${OtpChallengeSchema.attempts} + 1`,
        })
        .where(eq(OtpChallengeSchema.id, challengeId));

      throw new UnauthorizedException('Invalid code');
    }

    // 2. Выполняем авторизацию в транзакции

    return this.db.transaction(async (tx) => {
      const now = new Date();

      // Повторно проверяем и погашаем OTP.
      // Защищает от повторного использования кода.

      const [consumedChallenge] = await tx
        .update(OtpChallengeSchema)
        .set({
          consumedAt: now,
        })
        .where(
          and(
            eq(OtpChallengeSchema.id, challengeId),
            eq(OtpChallengeSchema.codeHash, challenge.codeHash),
            isNull(OtpChallengeSchema.consumedAt),
            sql`${OtpChallengeSchema.expiresAt} > ${now}`,
            sql`${OtpChallengeSchema.attempts} < 5`,
          ),
        )
        .returning();

      if (!consumedChallenge) {
        throw new UnauthorizedException('Invalid challenge');
      }

      // 3. Ищем пользователя

      let [user] = await tx
        .select()
        .from(UsersSchema)
        .where(eq(UsersSchema.phoneE164, consumedChallenge.phoneE164))
        .limit(1);

      const isNewUser = !user;

      // 4. Если пользователя нет — создаём

      if (!user) {
        [user] = await tx
          .insert(UsersSchema)
          .values({
            phoneE164: consumedChallenge.phoneE164,
            username: this.generateUsername(challengeId),
            displayName: '',
            status: 'ACTIVE',
          })
          .returning();
      }

      if (user.status !== 'ACTIVE') {
        throw new UnauthorizedException('Account is not active');
      }

      // 5. Создаём устройство

      const [device] = await tx
        .insert(DeviceSchema)
        .values({
          userId: user.id,
          deviceName: dto.device.name,
          deviceType: dto.device.type,
          platform: dto.device.platform,
          appVersion: dto.appVersion,
          identityKeyFingerprint: dto.device.identityKeyFingerprint,
          connectedAt: now,
          lastActiveAt: now,
          status: 'ACTIVE',
        })
        .returning();

      // 6. Генерируем Refresh Token

      const refreshToken = randomBytes(32).toString('hex');

      const refreshTokenHash = this.hashRefreshToken(refreshToken);

      // 7. Создаём сессию

      const [session] = await tx
        .insert(SessionSchema)
        .values({
          userId: user.id,
          deviceId: device.id,
          refreshTokenHash,
          ipAddress: '127.0.0.1',
          userAgent: 'Test Client',
          createdAt: now,
          lastSeenAt: now,
          expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
        })
        .returning();

      // 8. Генерируем тестовый Access Token

      const accessToken = await this.jwtService.signAsync({
        sub: user.id,
        sessionId: session.id,
        deviceId: device.id,
      });

      // 9. Возвращаем результат

      return {
        accessToken,
        refreshToken,
        isNewUser,
        sessionId: session.id,
        deviceId: device.id,
        user: {
          id: user.id,
          phoneE164: user.phoneE164,
          username: user.username,
          displayName: user.displayName,
        },
      };
    });
  }
}
