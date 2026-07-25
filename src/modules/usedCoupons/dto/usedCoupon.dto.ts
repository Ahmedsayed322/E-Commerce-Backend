import { IsMongoId, IsOptional, IsString } from 'class-validator';

export class MarkUsedCouponDto {
  @IsMongoId()
  couponId: string;

  @IsString()
  couponCode: string;

  @IsOptional()
  @IsMongoId()
  orderId?: string;
}
