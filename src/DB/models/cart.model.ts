import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Product } from './product.model';
import { User } from './user.model';
@Schema({
  strictQuery: true,
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  virtuals: true,
})
class cartProduct {
  @Prop({ type: Types.ObjectId, required: true, ref: Product.name })
  product: Types.ObjectId;
  @Prop({ type: Number, default: 1 })
  quantity: number;
  @Prop({ type: Number, required: true })
  finalPrice: number;
}
const cartProductSchema = SchemaFactory.createForClass(cartProduct);
@Schema({
  strictQuery: true,
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  virtuals: true,
})
export class Cart {
  @Prop({ type: Types.ObjectId, required: true, ref: User.name })
  userId: Types.ObjectId;
  @Prop({ type: [{ type: cartProductSchema }] })
  products: cartProduct[];
  @Prop({ type: Number, default: 0 })
  grandTotal: number;
}
export const CartSchema = SchemaFactory.createForClass(Cart);
export type CartDocument = HydratedDocument<Cart>;
export const CartModel = MongooseModule.forFeatureAsync([
  {
    name: Cart.name,
    useFactory() {
      const schema = CartSchema;
      schema.pre('save', function () {
        this.grandTotal = this.products.reduce(
          (a, c) => a + c.finalPrice * c.quantity,
          0,
        );
      });
      return schema;
    },
  },
]);
