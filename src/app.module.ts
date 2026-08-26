import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MongooseModule } from '@nestjs/mongoose';
import { UserModule } from './modules/user/user.module';
import { ConfigModule } from '@nestjs/config';
import { redisModule } from './common/service/redis/redis.module';
import { MulterModule } from '@nestjs/platform-express';
import multer from 'multer';
import { S3Service } from './common/service/s3/s3.service';
import { BrandsModule } from './modules/brands/brands.module';
import { CategoryModule } from './modules/category/category.module';
import { ProductsModule } from './modules/products/products.module';
import { CartModule } from './modules/cart/cart.module';
import { WishlistModule } from './modules/wishlist/wishlist.module';
import { CouponModule } from './modules/coupon/coupon.module';
import { OrderModule } from './modules/order/order.module';
import { UsedCouponsModule } from './modules/usedCoupons/usedCoupons.module';
import { ReviewModule } from './modules/review/review.module';
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60000,
          limit: 20,
        },
      ],
    }),

    ConfigModule.forRoot({
      envFilePath: ['.env.development', '.env.production'],
      isGlobal: true,
    }),

    UserModule,
    redisModule,
    MongooseModule.forRoot(process.env.DB_URI!),
    BrandsModule,
    CategoryModule,
    ProductsModule,
    CartModule,
    WishlistModule,

    CouponModule,
    UsedCouponsModule,
    OrderModule,
    ReviewModule,
  ],
  controllers: [AppController],
  providers: [AppService, S3Service],
})
export class AppModule {}
