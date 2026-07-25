import { Body, Controller, Get, Patch } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { RoleEnum } from '../../common/enum/role.enum';
import { User } from '../../common/decorators/user.decorator';
import { MongoIdDto } from '../brands/dto/brands.dto';
import { type UserDocument } from '../../DB/models/user.model';
import { IdPipe } from '../../common/pipes/id.pipe';

@Controller('api/wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}
  @Get('')
  @Auth([RoleEnum.admin, RoleEnum.user])
  async getWishlist(@User() user: UserDocument) {
    return await this.wishlistService.getMyWishlist(user);
  }
  @Patch('')
  @Auth([RoleEnum.admin, RoleEnum.user])
  async updateWishlist(
    @User() user: UserDocument,
    @Body(IdPipe) body: MongoIdDto,
  ) {
    return await this.wishlistService.updateWishlist(body.id, user);
  }
}
