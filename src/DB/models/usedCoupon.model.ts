import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Coupon } from './coupon.model';
import { User } from './user.model';

@Schema({
  strictQuery: true,
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class UsedCoupon {
  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
  })
  userId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: Coupon.name,
    required: true,
  })
  couponId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    required: false,
  })
  orderId?: Types.ObjectId;
}

export const usedCouponSchema = SchemaFactory.createForClass(UsedCoupon);
export type UsedCouponDocument = HydratedDocument<UsedCoupon>;
export const UsedCouponModel = MongooseModule.forFeature([
  { name: UsedCoupon.name, schema: usedCouponSchema },
]);
