import BaseRepository from './base.repo';
import { InjectModel } from '@nestjs/mongoose';
import { Order } from '../DB/models/order.model';
import { Model } from 'mongoose';

export class OrderRepo extends BaseRepository<Order> {
  constructor(@InjectModel(Order.name) protected model: Model<Order>) {
    super(model);
  }
}
