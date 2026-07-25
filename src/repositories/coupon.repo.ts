import { InjectModel } from '@nestjs/mongoose';
import BaseRepository from './base.repo';
import { Model } from 'mongoose';
import { Injectable } from '@nestjs/common';
import { Coupon } from '../DB/models/coupon.model';

@Injectable()
export class CouponRepo extends BaseRepository<Coupon> {
  constructor(@InjectModel(Coupon.name) protected couponModel: Model<Coupon>) {
    super(couponModel);
  }
}
