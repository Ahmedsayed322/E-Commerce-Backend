import { Model } from 'mongoose';
import { Cart } from '../DB/models/cart.model';
import BaseRepository from './base.repo';
import { InjectModel } from '@nestjs/mongoose';

export class CartRepo extends BaseRepository<Cart> {
  constructor(@InjectModel(Cart.name) protected cartModel: Model<Cart>) {
    super(cartModel);
  }
}
