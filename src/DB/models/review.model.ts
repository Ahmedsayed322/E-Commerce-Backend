import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { User } from './user.model';
import { Product } from './product.model';

@Schema({
  strictQuery: true,
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  virtuals: true,
})
export class Review {
  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
  })
  user: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: Product.name,
    required: true,
  })
  product: Types.ObjectId;

  @Prop({
    type: Number,
    required: true,
    min: 0,
    max: 5,
  })
  rate: number;

  @Prop({
    type: String,
    required: false,
    trim: true,
  })
  comment?: string;

  @Prop({
    type: Date,
    required: false,
  })
  deletedAt?: Date;
}

export const reviewSchema = SchemaFactory.createForClass(Review);
export type ReviewDocument = HydratedDocument<Review>;
export const ReviewModel = MongooseModule.forFeatureAsync([
  {
    name: Review.name,
    useFactory: () => {
      const schema = reviewSchema;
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
      schema.index({ user: 1, product: 1 }, { unique: true });
      return schema;
    },
  },
]);
