import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, UpdateQuery } from 'mongoose';
import { User } from './user.model';

@Schema({
  strictQuery: true,
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  virtuals: true,
})
export class Coupon {
  @Prop({
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true,
    minlength: 2,
    maxlength: 50,
  })
  code: string;

  @Prop({
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  })
  amount: number;

  @Prop({
    type: Date,
    required: true,
  })
  startDate: Date;

  @Prop({
    type: Date,
    required: true,
  })
  endDate: Date;

  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
  })
  createdBy: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
  })
  updatedBy: Types.ObjectId;

  @Prop({
    type: Date,
    required: false,
  })
  deletedAt: Date;

}

export const couponSchema = SchemaFactory.createForClass(Coupon);
export type CouponDocument = HydratedDocument<Coupon>;
export const CouponModel = MongooseModule.forFeatureAsync([
  {
    name: Coupon.name,
    useFactory: () => {
      const schema = couponSchema;
      schema.pre(['updateOne', 'findOneAndUpdate'], function (next) {
        const update = this.getUpdate() as UpdateQuery<Coupon>;
        if (update?.code) {
          update.code = update.code.toUpperCase();
        }
      });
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
      schema.index({ code: 1 }, { unique: true });
      return schema;
    },
  },
]);
