import { IsMongoId, IsNotEmpty, IsNumber, IsPositive, IsString, Min } from 'class-validator';

export class AddProductToCartDto {
  @IsMongoId()
  @IsNotEmpty()
  productId: string;
  @IsNumber()
  @IsNotEmpty()
  @IsPositive()
  @Min(1)
  quantity: number;
}
export class AdjustQuantityDto {
  @IsNumber()
  @IsNotEmpty()
  @IsPositive()
  @Min(1)
  quantity: number;
}
