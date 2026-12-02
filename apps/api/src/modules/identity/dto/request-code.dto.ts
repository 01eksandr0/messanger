import { IsString, Matches } from 'class-validator';

export class RequestCodeDto {
  @IsString()
  @Matches(/^\+[1-9]\d{1,14}$/)
  phoneE164: string;
}
