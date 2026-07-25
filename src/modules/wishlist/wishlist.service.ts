import { Injectable, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { UserDocument } from '../../DB/models/user.model';
import { WishlistRepo } from '../../repositories/wishlist.repo';
import { ProductRepo } from '../../repositories/product.repo';
import { successfulResponse } from '../../common/utils/response/successResponse';


@Injectable()
export class WishlistService {
  constructor(
    private readonly wishlist: WishlistRepo,
    private readonly productRepo: ProductRepo,
  ) {}
  async updateWishlist(productId: Types.ObjectId, user: UserDocument) {
    const product = await this.productRepo.findById(productId);
    if (!product) throw new NotFoundException('product not found');
    let newWishlist;
    let isNew = false;
    newWishlist = await this.wishlist.findOneAndUpdate(
      {
        userId: user._id,
        products: { $in: [productId] },
      },
      {
        $pull: {
          products: productId,
        },
      },
      {
        returnDocument: 'after',
      },
    );
    if (!newWishlist) {
      newWishlist = await this.wishlist.findOneAndUpdate(
        {
          userId: user._id,
        },
        {
          $push: { products: productId },
        },

        {
          returnDocument: 'after',
        },
      );
      isNew = true;
    }
    return successfulResponse(
      isNew ? 'item added to wishlist' : 'item removed from wishlist',
      200,
      {
        wishlist: newWishlist,
      },
    );
  }
  async getMyWishlist(user: UserDocument) {
    const wishlist = await this.wishlist.findOne(
      { userId: user._id },
      {},
      {
        populate: [
          {
            path: 'products',
            select:'title price priceAfterDiscount mainImage'
          },
        ],
      },
    );
    return successfulResponse('wishlist fetched successfully', 200, {
      wishlist,
    });
  }
}
