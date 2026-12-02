import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string[] {
    return ['First message', 'Second message', 'Third message'];
  }
}
