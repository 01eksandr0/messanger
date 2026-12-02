import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  async sendCode(phoneE164: string, code: string): Promise<void> {
    if (process.env.NODE_ENV !== 'development') {
      throw new Error('SMS provider is not configured');
    }

    this.logger.log(`SMS to ${phoneE164}: ${code}`);
  }
}
