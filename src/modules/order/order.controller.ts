import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { RoleEnum } from '../../common/enum/role.enum';
import { User } from '../../common/decorators/user.decorator';
import { type UserDocument } from '../../DB/models/user.model';
import { CreateOrderDto, UpdateOrderStatusDto } from './dto/order.dto';
import { IdPipe } from '../../common/pipes/id.pipe';
import { MongoIdDto } from '../brands/dto/brands.dto';
import { type Response } from 'express';
import { responsePage } from '../../common/html/payment.Response.html';
import { DeleteQueryDto } from '../products/dto/product.dto';

@Controller('api/order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @Auth([RoleEnum.admin, RoleEnum.user])
  async createOrder(@User() user: UserDocument, @Body() body: CreateOrderDto) {
    return await this.orderService.createOrder(body, user);
  }

  @Get()
  @Auth([RoleEnum.admin, RoleEnum.user])
  async getOrders(@Query() query: any, @User() user: UserDocument) {
    return await this.orderService.getOrders(query, user);
  }

  @Get(':id')
  @Auth([RoleEnum.admin, RoleEnum.user])
  async getOrder(@Param(IdPipe) param: MongoIdDto, @User() user: UserDocument) {
    return await this.orderService.getOrder(param.id, user);
  }

  @Patch(':id/status')
  @Auth([RoleEnum.admin])
  async updateOrderStatus(
    @Param(IdPipe) param: MongoIdDto,
    @Body() body: UpdateOrderStatusDto,
  ) {
    return await this.orderService.updateOrderStatus(param.id, body);
  }

  @Patch(':id')
  @Auth([RoleEnum.admin])
  async updateOrder(
    @Param(IdPipe) param: MongoIdDto,
    @Body() body: UpdateOrderStatusDto,
  ) {
    return await this.orderService.updateOrderStatus(param.id, body);
  }

  @Post('pay/:id')
  @Auth([RoleEnum.admin, RoleEnum.user])
  async pay(@User() user: UserDocument, @Param(IdPipe) Param: MongoIdDto) {
    return await this.orderService.payWithPayMob(Param.id, user);
  }

  @Post('refund/:id')
  @Auth([RoleEnum.admin])
  async refund(@Param(IdPipe) Param: MongoIdDto) {
    return await this.orderService.refundOrder(Param.id);
  }

  @Post('paymob/webhook')
  async paymobWebhook(@Body() body: any, @Query() query: any) {
    return await this.orderService.paymentWebhook(body, query.hmac);
  }

  @Get('paymob/response')
  async paymobResponse(
    @Body() body: any,
    @Query() query: any,
    @Res() res: Response,
  ) {
    if (query?.success === true) return res.send(responsePage);
    return { failed: true };
  }

  @Delete(':id')
  @Auth([RoleEnum.admin])
  async deleteCategory(
    @Param() params: MongoIdDto,
    @User() user: UserDocument,
    @Query() query: DeleteQueryDto,
  ) {
    return await this.orderService.deleteOrder(params.id, user, query);
  }
}
