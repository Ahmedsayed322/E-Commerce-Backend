import { Module } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { WishlistController } from './wishlist.controller';
import { ProductModel } from '../../DB/models/product.model';
import { UserModel } from '../../DB/models/user.model';
import { WishlistModel } from '../../DB/models/wishlist.model';
import { ProductsService } from '../products/products.service';
import { ProductRepo } from '../../repositories/product.repo';
import { JwtService } from '@nestjs/jwt';
import { TokenService } from '../../common/service/token/token.service';
import { WishlistRepo } from '../../repositories/wishlist.repo';
import { UserRepo } from '../../repositories/user.repo';

@Module({
  controllers: [WishlistController],
  providers: [
    WishlistService,
    ProductRepo,
    JwtService,
    TokenService,
    WishlistRepo,
    UserRepo,
  ],
  imports: [UserModel, ProductModel, WishlistModel],
})
export class WishlistModule {}
