import { Body, Controller, Get, Post } from '@nestjs/common';
import { Auth } from '../../common/decorators/auth.decorator';
import { User } from '../../common/decorators/user.decorator';
import { RoleEnum } from '../../common/enum/role.enum';
import type { UserDocument } from '../../DB/models/user.model';
import { MarkUsedCouponDto } from './dto/usedCoupon.dto';
import { UsedCouponsService } from './usedCoupons.service';

@Controller('api/used-coupons')
export class UsedCouponsController {
  constructor(private readonly usedCouponsService: UsedCouponsService) {}


  @Get()
  @Auth([RoleEnum.user, RoleEnum.admin])
  async getMyUsedCoupons(@User() user: UserDocument) {
    return this.usedCouponsService.getUserUsedCoupons(user);
  }
}
