import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UsedCoupon } from '../DB/models/usedCoupon.model';
import BaseRepository from './base.repo';

@Injectable()
export class UsedCouponRepo extends BaseRepository<UsedCoupon> {
  constructor(
    @InjectModel(UsedCoupon.name) protected usedCouponModel: Model<UsedCoupon>,
  ) {
    super(usedCouponModel);
  }
}
