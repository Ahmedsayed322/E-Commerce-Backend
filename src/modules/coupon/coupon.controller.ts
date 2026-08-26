import {
  Controller,
  Post,
  Body,
  Get,
  Patch,
  Param,
  Query,
  Delete,
} from '@nestjs/common';
import { CouponService } from './coupon.service';

import { Auth } from '../../common/decorators/auth.decorator';
import { RoleEnum } from '../../common/enum/role.enum';
import { CreateCouponDto, UpdateCouponDto } from './dto/coupon.dto';
import { type UserDocument } from '../../DB/models/user.model';
import { User } from '../../common/decorators/user.decorator';
import { IdPipe } from '../../common/pipes/id.pipe';
import { MongoIdDto } from '../brands/dto/brands.dto';
import { DeleteQueryDto } from '../products/dto/product.dto';

@Controller('api/coupon')
export class CouponController {
  constructor(private readonly couponService: CouponService) {}

  @Auth([RoleEnum.admin])
  @Post()
  async createCoupon(
    @Body() body: CreateCouponDto,
    @User() user: UserDocument,
  ) {
    return await this.couponService.createCoupon(body, user);
  }

  @Auth([RoleEnum.admin, RoleEnum.user])
  @Get('check/:code')
  async checkCoupon(
    @Param('code') code: string,
    @User() user: UserDocument,
  ) {
    return await this.couponService.checkCoupon(code, user);
  }

  @Auth([RoleEnum.admin, RoleEnum.user])
  @Get('validate/:code')
  async validateCoupon(
    @Param('code') code: string,
    @User() user: UserDocument,
  ) {
    return await this.couponService.checkCoupon(code, user);
  }

  @Auth([RoleEnum.admin, RoleEnum.user])
  @Get()
  async getCoupons() {
    return this.couponService.getCoupons();
  }

  @Auth([RoleEnum.admin])
  @Patch(':id')
  async getUpdate(
    @Param(IdPipe) param: MongoIdDto,
    @Body() body: UpdateCouponDto,
    @User() user: UserDocument,
  ) {
    return await this.couponService.updateCoupons(param.id, body, user);
  }

  @Auth([RoleEnum.admin])
  @Delete(':id')
  async deleteCoupon(
    @Param(IdPipe) param: MongoIdDto,
    @Query() query: DeleteQueryDto,
    @User() user: UserDocument,
  ) {
    return await this.couponService.deleteCoupon(param.id, user, query);
  }
}
