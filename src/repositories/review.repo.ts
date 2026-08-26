import { InjectModel } from '@nestjs/mongoose';
import BaseRepository from './base.repo';
import { Model } from 'mongoose';
import { Injectable } from '@nestjs/common';
import { Review } from '../DB/models/review.model';

@Injectable()
export class ReviewRepo extends BaseRepository<Review> {
  constructor(@InjectModel(Review.name) protected reviewModel: Model<Review>) {
    super(reviewModel);
  }
}
