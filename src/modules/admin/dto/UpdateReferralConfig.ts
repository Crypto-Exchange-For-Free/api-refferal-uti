import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, Max, Min } from 'class-validator';

export class UpdateReferralConfigDto {
  @ApiProperty({ description: 'Commision Rate', example: '0.2' })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  commissionRate: string;
}
