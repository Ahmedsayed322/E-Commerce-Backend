import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCouponDto, UpdateCouponDto } from './dto/coupon.dto';
import { UserDocument } from '../../DB/models/user.model';
import { CouponRepo } from '../../repositories/coupon.repo';
import { UsedCouponRepo } from '../../repositories/usedCoupon.repo';
import { successfulResponse } from '../../common/utils/response/successResponse';
import { Types } from 'mongoose';
import { DeleteQueryDto } from '../products/dto/product.dto';
import crypto from 'crypto';

@Injectable()
export class CouponService {
  constructor(
    private readonly couponRepo: CouponRepo,
    private readonly usedCouponRepo: UsedCouponRepo,
  ) {}

  async createCoupon(body: CreateCouponDto, user: UserDocument) {
    const { amount, startDate, endDate } = body;
    if (new Date(startDate) > new Date(endDate))
      throw new BadRequestException('start date is bigger than end date');
    const code = crypto
      .randomUUID()
      .replace(/-/g, '')
      .slice(0, 6)
      .toUpperCase();
    const coupon = await this.couponRepo.create({
      code,
      amount,
      startDate: startDate as Date,
      endDate,
      createdBy: user._id,
      updatedBy: user._id,
    });
    return successfulResponse('coupon has been created.', 201, { coupon });
  }

  async getCoupons() {
    const coupons = await this.couponRepo.find({ isDeleted: { $ne: true } });
    return successfulResponse('coupons retrieved successfully', 200, {
      coupons,
    });
  }

  async checkCoupon(code: string, user?: UserDocument) {
    const cleanCode = code.trim().toUpperCase();
    const coupon = await this.couponRepo.findOne({
      code: cleanCode,
      isDeleted: { $ne: true },
    });
    if (!coupon) {
      throw new NotFoundException('Invalid coupon code');
    }
    const now = new Date();
    if (coupon.startDate && new Date(coupon.startDate) > now) {
      throw new BadRequestException('Coupon is not active yet');
    }
    if (coupon.endDate && new Date(coupon.endDate) < now) {
      throw new BadRequestException('Coupon has expired');
    }

    if (user && user._id) {
      const existingUsage = await this.usedCouponRepo.findOne({
        userId: user._id,
        couponId: coupon._id,
      });
      if (existingUsage) {
        throw new BadRequestException('Coupon has already been used by your account');
      }
    }

    return successfulResponse('Coupon is valid and available for use', 200, {
      coupon,
      isUsed: false,
    });
  }

  async updateCoupons(
    id: Types.ObjectId,
    body: UpdateCouponDto,
    user: UserDocument,
  ) {
    const coupon = await this.couponRepo.findById(id);
    if (!coupon) throw new NotFoundException('coupon not found');
    const startDate = body.startDate ?? coupon.startDate;
    const endDate = body.endDate ?? coupon.endDate;
    if (new Date(startDate) > new Date(endDate)) {
      throw new BadRequestException('start date cannot be after end date');
    }
    const updatedCoupon = await this.couponRepo.findOneAndUpdate(
      { _id: id },
      { ...body, updatedBy: user._id },
      { returnDocument: 'after' },
    );
    return successfulResponse('coupon has been updated.', 200, {
      coupon: updatedCoupon,
    });
  }

  async deleteCoupon(
    id: Types.ObjectId,
    user: UserDocument,
    query: DeleteQueryDto,
  ) {
    if (query.method === 'hard') {
      const coupon = await this.couponRepo.deleteOne({
        _id: id,
      });
      if (!coupon) throw new NotFoundException('coupon Not Found');

      return successfulResponse(
        'coupon has been deleted(hard) successfully',
        200,
        { coupon },
      );
    } else if (query.method === 'soft') {
      const coupon = await this.couponRepo.softDeleteOne(
        {
          _id: id,
        },
        user._id,
      );
      if (!coupon) throw new NotFoundException('coupon Not Found');
      return successfulResponse(
        'coupon has been deleted(soft)  successfully',
        200,
        { coupon },
      );
    }
  }
}
