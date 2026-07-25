import {
  HttpException,
  HttpStatus,
  Injectable,
  PipeTransform,
} from '@nestjs/common';
import { Types } from 'mongoose';

@Injectable()
export class IdPipe implements PipeTransform {
  transform(value: { id: string }): { id: Types.ObjectId } {
    return { id: Types.ObjectId.createFromHexString(value.id) };
  }
}
