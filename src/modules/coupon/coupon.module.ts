import { Module } from '@nestjs/common';
import { CouponService } from './coupon.service';
import { CouponController } from './coupon.controller';
import { UserRepo } from '../../repositories/user.repo';
import { CouponRepo } from '../../repositories/coupon.repo';
import { UsedCouponRepo } from '../../repositories/usedCoupon.repo';
import { TokenService } from '../../common/service/token/token.service';
import { JwtService } from '@nestjs/jwt';
import { UserModel } from '../../DB/models/user.model';
import { CouponModel } from '../../DB/models/coupon.model';
import { UsedCouponModel } from '../../DB/models/usedCoupon.model';

@Module({
  controllers: [CouponController],
  providers: [
    CouponService,
    UserRepo,
    CouponRepo,
    UsedCouponRepo,
    TokenService,
    JwtService,
  ],
  imports: [UserModel, CouponModel, UsedCouponModel],
})
export class CouponModule {}
