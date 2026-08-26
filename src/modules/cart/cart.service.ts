import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AddProductToCartDto, AdjustQuantityDto } from './dto/cart.dto';
import { UserDocument } from '../../DB/models/user.model';
import { CartRepo } from '../../repositories/cart.repo';
import { ProductRepo } from '../../repositories/product.repo';
import { Types } from 'mongoose';
import { CartDocument } from '../../DB/models/cart.model';
import { successfulResponse } from '../../common/utils/response/successResponse';

@Injectable()
export class CartService {
  constructor(
    private readonly cartModel: CartRepo,
    private readonly productModel: ProductRepo,
  ) {}

  private async getPopulatedCart(cartId: Types.ObjectId) {
    return await this.cartModel.findById(cartId, {
      populate: {
        path: 'products.product',
        select: 'title _id mainImage price priceAfterDiscount discount stock',
      },
    });
  }

  async addProduct(body: AddProductToCartDto, user: UserDocument) {
    const { productId, quantity } = body;
    const modifiedProductId = Types.ObjectId.createFromHexString(productId);
    const product = await this.productModel.findOne({ _id: modifiedProductId });
    if (!product) throw new NotFoundException('product not found.');
    if (product.stock < quantity) {
      throw new NotFoundException('quantity is more than our stock');
    }
    const cart = await this.cartModel.findOne({ userId: user._id });
    let newCart: CartDocument;
    if (!cart) {
      newCart = await this.cartModel.create({
        userId: user._id,
        products: [
          {
            product: modifiedProductId,
            quantity: quantity,
            finalPrice: product.priceAfterDiscount
              ? product.priceAfterDiscount
              : product.price,
          },
        ],
      });
    } else {
      const isExistProduct = cart.products.find((p) =>
        p.product.equals(modifiedProductId),
      );
      if (isExistProduct)
        throw new BadRequestException('product already exists in cart.');
      cart.products.push({
        product: modifiedProductId,
        quantity: quantity,
        finalPrice: product.priceAfterDiscount
          ? product.priceAfterDiscount
          : product.price,
      });
      await cart.save();
      newCart = cart;
    }
    const populated = await this.getPopulatedCart(newCart._id);
    return successfulResponse('product has been added to cart', 200, {
      cart: populated || newCart,
    });
  }

  async removeProductFromCart(id: Types.ObjectId, user: UserDocument) {
    const isExist = await this.productModel.findById(id);
    if (!isExist) throw new NotFoundException('product not found.');
    const cart = await this.cartModel.findOne({
      'products.product': id,
      userId: user._id,
    });
    if (!cart) throw new NotFoundException('product not found in your cart.');
    cart.products = cart.products.filter((p) => !p.product.equals(id));
    await cart.save();
    const populated = await this.getPopulatedCart(cart._id);
    return successfulResponse('product deleted from your cart ', 200, {
      cart: populated || cart,
    });
  }

  async adjustQuantity(
    id: Types.ObjectId,
    body: AdjustQuantityDto,
    user: UserDocument,
  ) {
    const product = await this.productModel.findById(id);
    if (!product) throw new NotFoundException('product not found.');
    const cart = await this.cartModel.findOne({
      'products.product': id,
      userId: user._id,
    });
    if (!cart) throw new NotFoundException('product not found in your cart.');
    if (body.quantity > product.stock)
      throw new BadRequestException('quantity is more than our stock.');
    cart.products = cart.products.map((p) => {
      if (p.product.equals(id)) {
        p.quantity = body.quantity;
      }
      return p;
    });
    await cart.save();
    const populated = await this.getPopulatedCart(cart._id);
    return successfulResponse('quantity has been updated your cart ', 200, {
      cart: populated || cart,
    });
  }

  async getMyCart(user: UserDocument) {
    const cart = await this.cartModel.findOne(
      { userId: user._id },
      {},
      {
        populate: {
          path: 'products.product',
          select: 'title _id mainImage price priceAfterDiscount discount stock',
        },
      },
    );

    return successfulResponse('done', 200, { cart });
  }
}
