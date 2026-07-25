import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { AtLeastOne } from '../../../common/decorators/brand.decorator';

export class CreateCouponDto {
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  amount: number;
  @IsDate()
  @Type(() => Date)

  startDate: Date;
  @IsDate()
  @IsNotEmpty()
  @Type(() => Date)
  endDate: Date;
}
@AtLeastOne(['amount', 'startDate', 'endDate'])
export class UpdateCouponDto extends PartialType(CreateCouponDto) {}
