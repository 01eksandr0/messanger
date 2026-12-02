import { Module } from '@nestjs/common';
import { IdentityService } from './identity.service.js';
import { IdentityController } from './identity.controller.js';
import { SmsService } from './services/sms.service.js';

@Module({
  controllers: [IdentityController],
  providers: [IdentityService, SmsService],
})
export class IdentityModule {}
