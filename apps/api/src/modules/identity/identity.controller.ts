import { Controller, Get, Post, Body } from '@nestjs/common';
import { IdentityService } from './identity.service.js';
import { RequestCodeDto } from './dto/request-code.dto.js';

@Controller('identity')
export class IdentityController {
  constructor(private readonly identityService: IdentityService) {}

  @Post('request-code')
  async requestCode(@Body() dto: RequestCodeDto) {
    return this.identityService.requestCode(dto);
  }

  @Post('verify-code')
  async verifyCode(@Body() dto: any) {
    return this.identityService.verifyCode(dto);
  }
}
