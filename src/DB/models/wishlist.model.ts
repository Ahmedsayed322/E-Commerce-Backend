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
export class Wishlist {
  @Prop({ type: Types.ObjectId, required: true, ref: User.name })
  userId: Types.ObjectId;
  @Prop({ type: [{ type: Types.ObjectId, ref: Product.name }], default: [] })
  products: Types.ObjectId[];
}
export const wishlistSchema = SchemaFactory.createForClass(Wishlist);
export type wishlistDocument = HydratedDocument<Wishlist>;
export const WishlistModel = MongooseModule.forFeatureAsync([
  {
    name: Wishlist.name,
    useFactory() {
      const schema = wishlistSchema;
      schema.index({ userId: 1 });
      return schema;
    },
  },
]);
