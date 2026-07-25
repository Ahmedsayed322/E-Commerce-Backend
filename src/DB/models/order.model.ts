import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import { User } from './user.model';
import {
  OrderStatusEnum,
  PaymentMethodEnum,
  PaymentStatusEnum,
} from '../../common/enum/order.enum';
import { string } from 'zod/v3';
import { Cart } from './cart.model';
import { Coupon } from './coupon.model';

@Schema({
  strictQuery: true,
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  virtuals: true,
})
export class Order {
  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
  })
  user: Types.ObjectId;
  @Prop({
    type: Types.ObjectId,
    ref: Cart.name,
    required: true,
  })
  cart: Types.ObjectId;
  @Prop({
    type: Types.ObjectId,
    ref: Coupon.name,
  })
  coupon: Types.ObjectId;
  @Prop({
    type: Number,
    min: 0,
    required: true,
  })
  totalPrice: number;
  @Prop({
    type: String,
    required: true,
  })
  phone: string;
  @Prop({
    type: String,
    required: true,
  })
  address: string;
  @Prop({
    type: String,
    enum: PaymentMethodEnum,
    required: true,
  })
  paymentMethod: PaymentMethodEnum;
  @Prop({
    type: String,
    enum: OrderStatusEnum,

    default: OrderStatusEnum.PENDING,
  })
  status: OrderStatusEnum;
  @Prop({
    type: Date,
    default: Date.now() + 3 * 24 * 60 * 60 * 1000,
  })
  arrivedAt: Date;
  @Prop({
    type: {
      paidAt: Date,
      deliveredAt: Date,
      refundedAt: Date,
    },
  })
  orderChanges: {
    paidAt: Date;
    deliveredAt: Date;
    refundedAt: Date;
  };
  @Prop({ type: String, enum: PaymentStatusEnum, required: true })
  paymentStatus: PaymentStatusEnum;
  @Prop({
    type: String,
  })
  trxId: string;
  @Prop({ type: Date })
  deletedAt: Date;
}
const orderSchema = SchemaFactory.createForClass(Order);
export type OrderDocument = HydratedDocument<Order>;
export const OrderModel = MongooseModule.forFeatureAsync([
  {
    name: Order.name,
    useFactory() {
      const schema = orderSchema;
      schema.pre(['find', 'findOne', 'countDocuments'], function () {
        const query = this.getQuery();
        if (query.paranoid !== true) {
          delete query.paranoid;
          this.setQuery({
            ...query,
            deletedAt: { $exists: false },
          });
        } else {
          delete query.paranoid;
          this.setQuery(query);
        }
      });

      return schema;
    },
  },
]);
