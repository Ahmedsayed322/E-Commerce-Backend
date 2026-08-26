import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ReviewService } from './review.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { RoleEnum } from '../../common/enum/role.enum';
import { User } from '../../common/decorators/user.decorator';
import { type UserDocument } from '../../DB/models/user.model';
import { CreateReviewDto, UpdateReviewDto } from './dto/review.dto';
import { IdPipe } from '../../common/pipes/id.pipe';
import { MongoIdDto } from '../brands/dto/brands.dto';
import { DeleteQueryDto } from '../products/dto/product.dto';

@Controller('api/review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post()
  @Auth([RoleEnum.admin, RoleEnum.user])
  async createReview(
    @Body() body: CreateReviewDto,
    @User() user: UserDocument,
  ) {
    return await this.reviewService.createReview(body, user);
  }

  @Get('product/:id')
  async getProductReviews(@Param(IdPipe) param: MongoIdDto) {
    return await this.reviewService.getProductReviews(param.id);
  }

  @Get()
  async getReviews(@Query() query: any) {
    return await this.reviewService.getReviews(query);
  }

  @Patch(':id')
  @Auth([RoleEnum.admin, RoleEnum.user])
  async updateReview(
    @Param(IdPipe) param: MongoIdDto,
    @Body() body: UpdateReviewDto,
    @User() user: UserDocument,
  ) {
    return await this.reviewService.updateReview(param.id, body, user);
  }

  @Delete(':id')
  @Auth([RoleEnum.admin, RoleEnum.user])
  async deleteReview(
    @Param(IdPipe) param: MongoIdDto,
    @User() user: UserDocument,
    @Query() query: DeleteQueryDto,
  ) {
    return await this.reviewService.deleteReview(param.id, user, query);
  }
}
