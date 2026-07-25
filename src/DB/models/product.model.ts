import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, UpdateQuery } from 'mongoose';
import { Brand } from './brand.model';
import slugify from 'slugify';
import { Category } from './category.model';
import { User } from '../../common/decorators/user.decorator';

@Schema({
  strictQuery: true,
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  virtuals: true,
})
export class Product {
  @Prop({
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 200,
  })
  title: string;

  @Prop({
    unique: true,
    lowercase: true,
    trim: true,
    default: function (this: Product) {
      return slugify(this.title, {
        replacement: '_',
        lower: true,
        strict: true,
      });
    },
  })
  slug: string;
  @Prop({
    maxlength: 2000,
  })
  description?: string;
  @Prop({
    required: true,
    min: 0,
  })
  price: number;
  @Prop({
    default: 0,
    min: 0,
  })
  discount: number;
  @Prop({
    default: 0,
    min: 0,
  
  })
  stock: number;

  @Prop({
    type: Types.ObjectId,
    ref: Category.name,
    required: true,
  })
  category: Types.ObjectId;

  // @Prop({
  //   type: [Types.ObjectId],
  //   ref: 'SubCategory',
  //   default: [],
  // })
  // subCategories: Types.ObjectId[];

  @Prop({
    type: Types.ObjectId,
    ref: Brand.name,
  })
  brand: Types.ObjectId;
  @Prop({
    type: String,
    required: true,
  })
  mainImage: string;
  @Prop({
    type: [String],
    default: [],
  })
  images: string[];
  @Prop({
    type: Number,
    required: false,
    default: function (this: Product) {
      if (this.discount > 0)
        return this.price - this.price * (this.discount / 100);
      return undefined;
    },
  })
  priceAfterDiscount: number;
  @Prop({
    default: 0,
  })
  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
  })
  updatedBy: Types.ObjectId;
  sold: number;
  @Prop({
    default: 0,
  })
  ratingAverage: number;
  @Prop({
    default: 0,
  })
  ratingCount: number;
  @Prop({
    type: Date,
    required: false,
  })
  deletedAt: Date;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
export type ProductDocument = HydratedDocument<Product>;
export const ProductModel = MongooseModule.forFeatureAsync([
  {
    name: Product.name,
    useFactory: () => {
      const schema = ProductSchema;
      schema.pre('save', function () {
        if (this.isModified('price') || this.isModified('discount')) {
          this.priceAfterDiscount =
            this.price - this.price * (this.discount / 100);
        }
      });
      schema.pre(['updateOne', 'findOneAndUpdate'], function (next) {
        const update = this.getUpdate() as UpdateQuery<Product>;
        if (update?.title) {
          update.slug = slugify(update.title, {
            replacement: '_',
            lower: true,
            strict: true,
          });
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
      return schema;
    },
  },
]);
