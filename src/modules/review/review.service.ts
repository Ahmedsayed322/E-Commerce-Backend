import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateReviewDto, UpdateReviewDto } from './dto/review.dto';
import { UserDocument } from '../../DB/models/user.model';
import { ReviewRepo } from '../../repositories/review.repo';
import { ProductRepo } from '../../repositories/product.repo';
import { successfulResponse } from '../../common/utils/response/successResponse';
import { Types } from 'mongoose';
import { RoleEnum } from '../../common/enum/role.enum';
import { DeleteQueryDto } from '../products/dto/product.dto';

@Injectable()
export class ReviewService {
  constructor(
    private readonly reviewRepo: ReviewRepo,
    private readonly productRepo: ProductRepo,
  ) {}

  async createReview(body: CreateReviewDto, user: UserDocument) {
    const productId = Types.ObjectId.createFromHexString(body.product);
    const product = await this.productRepo.findById(productId);
    if (!product) throw new NotFoundException('Product not found');

    const existing = await this.reviewRepo.findOne({
      user: user._id,
      product: productId,
    });
    if (existing) {
      throw new BadRequestException('You have already submitted a review for this product');
    }

    const review = await this.reviewRepo.create({
      user: user._id,
      product: productId,
      rate: body.rate,
      comment: body.comment,
    });

    await this.recalculateProductRating(productId);

    const populatedReview = await this.reviewRepo.findOne(
      { _id: review._id },
      {},
      {
        populate: [
          {
            path: 'user',
            select: 'firstName lastName email avatar',
          },
        ],
      },
    );

    return successfulResponse('Review submitted successfully', 201, {
      review: populatedReview,
    });
  }

  async getProductReviews(productId: Types.ObjectId) {
    const reviews = await this.reviewRepo.find(
      { product: productId },
      {},
      {
        sort: { createdAt: -1 },
        populate: [
          {
            path: 'user',
            select: 'firstName lastName email avatar',
          },
        ],
      },
    );
    return successfulResponse('Product reviews retrieved successfully', 200, {
      reviews,
    });
  }

  async getReviews(query?: any) {
    const search: any = {};
    if (query?.product) {
      search.product = Types.ObjectId.createFromHexString(query.product);
    }
    const reviews = await this.reviewRepo.paginate({
      page: query?.page,
      limit: query?.limit || 20,
      search,
      sort: { createdAt: -1 },
      populate: [
        {
          path: 'user',
          select: 'firstName lastName email avatar',
        },
        {
          path: 'product',
          select: 'title mainImage',
        },
      ],
    });
    return successfulResponse('Reviews retrieved successfully', 200, {
      reviews,
    });
  }

  async updateReview(
    id: Types.ObjectId,
    body: UpdateReviewDto,
    user: UserDocument,
  ) {
    const review = await this.reviewRepo.findById(id);
    if (!review) throw new NotFoundException('Review not found');

    if (
      user.role !== RoleEnum.admin &&
      review.user.toString() !== user._id.toString()
    ) {
      throw new ForbiddenException('You are only authorized to modify your own review');
    }

    const updated = await this.reviewRepo.findOneAndUpdate(
      { _id: id },
      { ...body },
      {
        returnDocument: 'after',
        populate: [
          {
            path: 'user',
            select: 'firstName lastName email avatar',
          },
        ],
      },
    );

    await this.recalculateProductRating(review.product);

    return successfulResponse('Review updated successfully', 200, {
      review: updated,
    });
  }

  async deleteReview(
    id: Types.ObjectId,
    user: UserDocument,
    query?: DeleteQueryDto,
  ) {
    const review = await this.reviewRepo.findById(id);
    if (!review) throw new NotFoundException('Review not found');

    if (
      user.role !== RoleEnum.admin &&
      review.user.toString() !== user._id.toString()
    ) {
      throw new ForbiddenException('You are only authorized to delete your own review');
    }

    const productId = review.product;

    if (query?.method === 'hard') {
      await this.reviewRepo.deleteOne({ _id: id });
    } else {
      await this.reviewRepo.softDeleteOne({ _id: id }, user._id);
    }

    await this.recalculateProductRating(productId);

    return successfulResponse('Review removed successfully', 200, {
      review,
    });
  }

  private async recalculateProductRating(productId: Types.ObjectId) {
    try {
      const allReviews = await this.reviewRepo.find({
        product: productId,
        deletedAt: { $exists: false },
      });

      if (!allReviews || allReviews.length === 0) {
        await this.productRepo.updateOne(
          { _id: productId },
          { ratingAverage: 0, ratingCount: 0 },
        );
        return;
      }

      const total = allReviews.reduce((acc, r) => acc + (r.rate || 0), 0);
      const ratingAverage = Math.round((total / allReviews.length) * 10) / 10;
      const ratingCount = allReviews.length;

      await this.productRepo.updateOne(
        { _id: productId },
        { ratingAverage, ratingCount },
      );
    } catch (err) {
      console.error('Error recalculating product rating:', err);
    }
  }
}
