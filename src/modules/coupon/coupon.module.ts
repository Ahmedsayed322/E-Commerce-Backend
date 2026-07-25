import { Module } from '@nestjs/common';
import { CouponService } from './coupon.service';
import { CouponController } from './coupon.controller';
import { UserRepo } from '../../repositories/user.repo';
import { CouponRepo } from '../../repositories/coupon.repo';
import { TokenService } from '../../common/service/token/token.service';
import { JwtService } from '@nestjs/jwt';
import { UserModel } from '../../DB/models/user.model';
import { CouponModel } from '../../DB/models/coupon.model';

@Module({
  controllers: [CouponController],
  providers: [CouponService, UserRepo, CouponRepo, TokenService, JwtService],
  imports: [UserModel, CouponModel],
})
export class CouponModule {}
