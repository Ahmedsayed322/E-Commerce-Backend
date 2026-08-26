import { Module } from '@nestjs/common';
import { ReviewService } from './review.service';
import { ReviewController } from './review.controller';
import { ReviewRepo } from '../../repositories/review.repo';
import { ProductRepo } from '../../repositories/product.repo';
import { UserRepo } from '../../repositories/user.repo';
import { TokenService } from '../../common/service/token/token.service';
import { JwtService } from '@nestjs/jwt';
import { ReviewModel } from '../../DB/models/review.model';
import { ProductModel } from '../../DB/models/product.model';
import { UserModel } from '../../DB/models/user.model';

@Module({
  controllers: [ReviewController],
  providers: [
    ReviewService,
    ReviewRepo,
    ProductRepo,
    UserRepo,
    TokenService,
    JwtService,
  ],
  imports: [ReviewModel, ProductModel, UserModel],
  exports: [ReviewService, ReviewRepo],
})
export class ReviewModule {}
