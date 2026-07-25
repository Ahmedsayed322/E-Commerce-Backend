import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {

  UsedCouponModel,
  
} from '../../DB/models/usedCoupon.model';
import { UsedCouponRepo } from '../../repositories/usedCoupon.repo';
import { UsedCouponsController } from './usedCoupons.controller';
import { UsedCouponsService } from './usedCoupons.service';
import { UserModel } from '../../DB/models/user.model';
import { JwtService } from '@nestjs/jwt';
import { TokenService } from '../../common/service/token/token.service';
import { UserRepo } from '../../repositories/user.repo';

@Module({
  imports: [UsedCouponModel, UserModel],
  controllers: [UsedCouponsController],
  providers: [UsedCouponsService, UsedCouponRepo, UserRepo,JwtService, TokenService],
  exports: [],
})
export class UsedCouponsModule {}
