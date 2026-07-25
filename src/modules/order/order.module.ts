import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { UserRepo } from '../../repositories/user.repo';
import { OrderRepo } from '../../repositories/order.model';
import { CartRepo } from '../../repositories/cart.repo';
import { ProductRepo } from '../../repositories/product.repo';
import { UserModel } from '../../DB/models/user.model';
import { CartModel } from '../../DB/models/cart.model';
import { OrderModel } from '../../DB/models/order.model';
import { TokenService } from '../../common/service/token/token.service';
import { JwtService } from '@nestjs/jwt';
import { CouponRepo } from '../../repositories/coupon.repo';
import { CouponModel } from '../../DB/models/coupon.model';
import { UsedCouponRepo } from '../../repositories/usedCoupon.repo';
import { UsedCouponModel } from '../../DB/models/usedCoupon.model';
import { ProductModel } from '../../DB/models/product.model';
import { PaymentService } from '../../common/service/payment/payment.service';

@Module({
  imports: [
    UserModel,
    CartModel,
    OrderModel,
    CouponModel,
    UsedCouponModel,
    ProductModel,
  ],
  controllers: [OrderController],
  providers: [
    OrderService,
    UserRepo,
    OrderRepo,
    CartRepo,
    ProductRepo,
    TokenService,
    JwtService,
    CouponRepo,
    UsedCouponRepo,
    PaymentService,
  ],
})
export class OrderModule {}
