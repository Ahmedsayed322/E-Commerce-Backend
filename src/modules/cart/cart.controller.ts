import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { User } from '../../common/decorators/user.decorator';
import { type UserDocument } from '../../DB/models/user.model';
import { AddProductToCartDto, AdjustQuantityDto } from './dto/cart.dto';
import { RoleEnum } from '../../common/enum/role.enum';
import { MongoIdDto } from '../brands/dto/brands.dto';
import { IdPipe } from '../../common/pipes/id.pipe';

@Controller('api/cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}
  @Auth([RoleEnum.admin, RoleEnum.user])
  @Post('add')
  async addProduct(
    @Body() body: AddProductToCartDto,
    @User() user: UserDocument,
  ) {
    return await this.cartService.addProduct(body, user);
  }
  @Auth([RoleEnum.admin, RoleEnum.user])
  @Patch(':id/quantity')
  async adjustQuantity(
    @Body() body: AdjustQuantityDto,
    @Param(IdPipe) param: MongoIdDto,
    @User() user: UserDocument,
  ) {
    return await this.cartService.adjustQuantity(param.id, body, user);
  }
  @Auth([RoleEnum.admin, RoleEnum.user])
  @Delete('remove/:id')
  async removeProduct(
    @Param(IdPipe) param: MongoIdDto,
    @User() user: UserDocument,
  ) {
    return await this.cartService.removeProductFromCart(param.id, user);
  }
  @Auth([RoleEnum.admin, RoleEnum.user])
  @Get('')
  async getCart(@User() user: UserDocument) {
    return await this.cartService.getMyCart( user);
  }
}
