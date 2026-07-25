import { Injectable, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { UserDocument } from '../../DB/models/user.model';
import { successfulResponse } from '../../common/utils/response/successResponse';
import { UsedCouponRepo } from '../../repositories/usedCoupon.repo';

@Injectable()
export class UsedCouponsService {
  constructor(private readonly usedCouponRepo: UsedCouponRepo) {}

  async getUserUsedCoupons(user: UserDocument) {
    const usedCoupons = await this.usedCouponRepo.find({ userId: user._id });
    return successfulResponse('used coupons fetched successfully', 200, {
      usedCoupons,
    });
  }
}
