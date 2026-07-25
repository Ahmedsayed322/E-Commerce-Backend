import { Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { CartModel } from '../../DB/models/cart.model';
import { ProductModel } from '../../DB/models/product.model';
import { UserModel } from '../../DB/models/user.model';

import { S3Service } from '../../common/service/s3/s3.service';
import { TokenService } from '../../common/service/token/token.service';
import { JwtService } from '@nestjs/jwt';
import { UserRepo } from '../../repositories/user.repo';
import { ProductRepo } from '../../repositories/product.repo';
import { CartRepo } from '../../repositories/cart.repo';

@Module({
  imports: [CartModel, ProductModel, UserModel],
  controllers: [CartController],
  providers: [
    CartService,
    ProductRepo,
    S3Service,
    TokenService,
    JwtService,
    UserRepo,
    CartRepo,
  ],
})
export class CartModule {}
