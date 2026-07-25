import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateOrderDto } from './dto/order.dto';
import { UserDocument } from '../../DB/models/user.model';
import { OrderRepo } from '../../repositories/order.model';
import { CouponRepo } from '../../repositories/coupon.repo';
import { CartRepo } from '../../repositories/cart.repo';
import { successfulResponse } from '../../common/utils/response/successResponse';
import { CouponDocument } from '../../DB/models/coupon.model';
import { UsedCouponRepo } from '../../repositories/usedCoupon.repo';
import { ProductRepo } from '../../repositories/product.repo';
import cryptoJs from 'crypto-js';
import {
  OrderStatusEnum,
  PaymentMethodEnum,
  PaymentStatusEnum,
} from '../../common/enum/order.enum';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection, Types } from 'mongoose';
import { PaymentService } from '../../common/service/payment/payment.service';
import { DeleteQueryDto } from '../products/dto/product.dto';

@Injectable()
export class OrderService {
  constructor(
    private readonly orderModel: OrderRepo,
    private readonly couponModel: CouponRepo,
    private readonly cartModel: CartRepo,
    private readonly usedCouponRepo: UsedCouponRepo,
    private readonly productModel: ProductRepo,
    @InjectConnection() private readonly connection: Connection,
    private readonly paymentGateway: PaymentService,
  ) {}
  async createOrder(body: CreateOrderDto, user: UserDocument) {
    const { coupon, address, paymentMethod, phone } = body;
    let discount = 0;
    let couponId: Types.ObjectId | undefined = undefined;
    if (coupon) {
      const isValid = await this.couponModel.findOne({ code: coupon });
      if (!isValid) throw new BadRequestException('invalid coupon');
      const existingUsage = await this.usedCouponRepo.findOne({
        userId: user._id,
        couponId: isValid._id,
      });
      if (existingUsage) {
        throw new BadRequestException(' coupon already used');
      }
      discount = isValid.amount / 100;
      couponId = isValid._id;
    }
    const cart = await this.cartModel.findOne(
      { userId: user._id },
      {},
      { populate: 'products.product' },
    );

    if (!cart || cart.products.length === 0) {
      throw new BadRequestException('your cart is empty');
    }

    for (const productItem of cart.products) {
      const isExist = await this.productModel.findOne({
        _id: productItem.product,
        stock: { $gte: productItem.quantity },
      });
      if (!isExist)
        throw new BadRequestException('product not found or out of stock');
    }
    let order;
    const session = await this.connection.startSession();
    try {
      session.startTransaction();

      order = await this.orderModel.create(
        {
          cart: cart?._id,
          user: user._id,
          address,
          paymentMethod,
          phone,
          coupon: coupon ? couponId : undefined,
          paymentStatus: PaymentStatusEnum.PENDING,
          totalPrice: cart!.grandTotal - discount * cart!.grandTotal,
        },
        session,
      );

      for (const productItem of cart.products) {
        await this.productModel.findOneAndUpdate(
          {
            _id: productItem.product,
          },
          {
            $inc: {
              stock: -productItem.quantity,
            },
          },
          { session },
        );
      }
      if (paymentMethod === PaymentMethodEnum.CASH) {
        cart.products = [];
        await cart.save({ validateModifiedOnly: true, session: session });
      }
      session.commitTransaction();
    } catch (e) {
      session.abortTransaction();
      console.log(e);

      throw new BadRequestException('something went wrong');
    }

    return successfulResponse('order has been made ', 201, {
      order,
    });
  }
  async payWithPayMob(id: Types.ObjectId, user: UserDocument) {
    const order = await this.orderModel.findOne(
      {
        _id: id,
        paymentMethod: PaymentMethodEnum.CARD,
        paymentStatus: PaymentStatusEnum.PENDING,
      },
      {},
      {
        populate: [
          {
            path: 'cart',
            populate: {
              path: 'products',
              populate: 'product',
            },
          },
          {
            path: 'coupon',
          },
        ],
      },
    );
    if (!order) throw new NotFoundException('order not found');
    let discount = 0;
    if (order.coupon) {
      discount = order.coupon['amount'] / 100;
    }
    const paymentLink = await this.paymentGateway.createIntention({
      address: order.address,
      orderId: order._id,
      extras: {
        orderId: order._id,
      },
      user,
      total: order.totalPrice * 100,
      phone_number: order.phone,
      items: order.cart['products'].map((p) => {
        console.log(p);

        return {
          name: p.product.title,
          description: p.product.description,
          amount:
            (p.product.priceAfterDiscount -
              p.product.priceAfterDiscount * discount) *
            100,
          quantity: p.quantity,
        };
      }),
    });
    return successfulResponse('done', 200, { paymentLink });
  }
  async paymentWebhook(body: any, HMAC: string) {
    if (body?.obj?.success == true && body.obj.pending === false) {
      const hmac = `${body?.obj.amount_cents}${body?.obj.created_at}${body?.obj.currency}${body?.obj.error_occured}${body?.obj.has_parent_transaction}${body?.obj.id}${body?.obj.integration_id}${body?.obj.is_3d_secure}${body?.obj.is_auth}${body?.obj.is_capture}${body?.obj.is_refunded}${body?.obj.is_standalone_payment}${body?.obj.is_voided}${body?.obj.order.id}${body?.obj.owner}${body?.obj.pending}${body?.obj.source_data.pan}${body?.obj.source_data.sub_type}${body?.obj.source_data.type}${body?.obj.success}`;
      const secretHmac = cryptoJs.HmacSHA512(hmac, process.env.HMAC as string);
      if (HMAC.toString() !== secretHmac.toString(cryptoJs.enc.Hex)) {
        throw new BadRequestException('invalid request');
      }
      const id = body?.obj?.payment_key_claims?.extra.orderId;
      const mdId = Types.ObjectId.createFromHexString(id);
      const order = await this.orderModel.findOneAndUpdate(
        { _id: mdId },
        {
          paymentStatus: PaymentStatusEnum.PAID,
          status: OrderStatusEnum.PENDING,
          trxId: body?.obj.id,
          orderChanges: {
            paidAt: Date.now(),
          },
        },
        {
          returnDocument: 'after',
        },
      );
      if (!order) throw new NotFoundException('order not found');
      if (order.coupon) {
        await this.usedCouponRepo.create({
          userId: order.user,
          couponId: order.coupon,
          orderId: order._id,
        });
      }
      const cart = await this.cartModel.findById(order.cart);
      cart!.products = [];
      cart?.save();
    }
  }
  async refundOrder(id: Types.ObjectId) {
    const order = await this.orderModel.findOneAndUpdate(
      {
        _id: id,
        paymentMethod: PaymentMethodEnum.CARD,
        paymentStatus: PaymentStatusEnum.PAID,
        status: { $nin: [OrderStatusEnum.DELIVERED] },
      },
      {
        paymentStatus: PaymentStatusEnum.REFUNDED,
        status: OrderStatusEnum.CANCELLED,
        orderChanges: {
          refundedAt: Date.now(),
        },
      },
      {
        returnDocument: 'after',
      },
    );
    if (!order) throw new BadRequestException('invalid request');
    try {
      await this.paymentGateway.refund(order.trxId as string, order.totalPrice);
    } catch (e) {
      throw new InternalServerErrorException(e);
    }
    return successfulResponse('order has been refunded', 200, { order });
  }
  async getOrders(query: any) {
    const orders = await this.orderModel.paginate({
      page: query.page,
      limit: query.limit,
    });
    return successfulResponse('orders retrieved successfully', 200, { orders });
  }
  async getOrder(id: Types.ObjectId) {
    const order = await this.orderModel.findById(id);
    if (!order) throw new NotFoundException('order not found');
    return successfulResponse('order retrieved successfully', 200, { order });
  }
  async deleteOrder(
    id: Types.ObjectId,
    user: UserDocument,
    query: DeleteQueryDto,
  ) {
    if (query.method === 'hard') {
      const order = await this.orderModel.deleteOne({
        _id: id,
      });
      if (!order) throw new NotFoundException('order Not Found');
      return successfulResponse(
        'order has been deleted(hard) successfully',
        200,
        { order },
      );
    } else if (query.method === 'soft') {
      const order = await this.orderModel.softDeleteOne(
        {
          _id: id,
        },
        user._id,
      );
      if (!order) throw new NotFoundException('order Not Found');
      return successfulResponse(
        'order has been deleted(soft)  successfully',
        200,
        { order },
      );
    }
  }
}
