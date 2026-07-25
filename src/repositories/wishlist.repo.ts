import { InjectModel } from '@nestjs/mongoose';
import { Wishlist } from '../DB/models/wishlist.model';
import BaseRepository from './base.repo';
import { Model } from 'mongoose';

export class WishlistRepo extends BaseRepository<Wishlist> {
  constructor(
    @InjectModel(Wishlist.name) protected wishlistModel: Model<Wishlist>,
  ) {
    super(wishlistModel);
  }
}
