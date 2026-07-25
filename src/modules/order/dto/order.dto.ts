import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
  Length,
} from 'class-validator';
import { PaymentMethodEnum } from '../../../common/enum/order.enum';

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  @IsPhoneNumber()
  phone: string;
  @IsNotEmpty()
  @IsString()
  address: string;
  @IsNotEmpty()
  @IsEnum(PaymentMethodEnum)
  paymentMethod: PaymentMethodEnum;
  @IsString()
  @IsOptional()
  @Length(6)
  coupon: string;
}
