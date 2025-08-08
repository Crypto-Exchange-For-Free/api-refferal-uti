import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, Max, Min } from 'class-validator';

export class CreateReferralRewardDto {
  @ApiProperty({ description: 'amount', example: '0.2' })
  @IsNotEmpty()
  @IsNumber()
  amount: number;

  @ApiProperty({ description: 'currencyId', example: 'fcex' })
  @IsNotEmpty()
  @IsString()
  currencyId: string;
}
