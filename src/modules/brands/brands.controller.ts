import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { BrandsService } from './brands.service';
import {
  createBrandDto,
  MongoIdDto,
  QueryDto,
  updateBrandDto,
} from './dto/brands.dto';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { multerCloud } from '../../common/utils/multer/multer.utils';
import { Auth } from '../../common/decorators/auth.decorator';
import { RoleEnum } from '../../common/enum/role.enum';
import { User } from '../../common/decorators/user.decorator';
import { type UserDocument } from '../../DB/models/user.model';
import { DeleteQueryDto } from '../products/dto/product.dto';
import { IdPipe } from '../../common/pipes/id.pipe';

@Controller('api/brands')
export class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  @Post()
  @Auth([RoleEnum.admin])
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'logo', maxCount: 1 },
        { name: 'image', maxCount: 1 },
      ],
      multerCloud({ isDiskStorage: false }),
    ),
  )
  async createBrand(
    @Body() body: createBrandDto,
    @UploadedFiles()
    files: {
      logo?: Express.Multer.File[];
      image?: Express.Multer.File[];
    },
    @User() user: UserDocument,
  ) {
    const file = files?.logo?.[0] || files?.image?.[0];
    if (!file) {
      throw new BadRequestException('Brand logo file is required');
    }
    return await this.brandsService.createBrand(body, file, user);
  }

  @Patch(':id')
  @Auth([RoleEnum.admin])
  async updateBrand(
    @Body() body: updateBrandDto,
    @Param(IdPipe) params: MongoIdDto,
    @User() user: UserDocument,
  ) {
    return await this.brandsService.updateBrand(params.id, body, user);
  }

  @Patch(':id/logo')
  @Auth([RoleEnum.admin])
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'logo', maxCount: 1 },
        { name: 'updatedLogo', maxCount: 1 },
        { name: 'image', maxCount: 1 },
      ],
      multerCloud({ isDiskStorage: false }),
    ),
  )
  async updateBrandLogo(
    @Param(IdPipe) params: MongoIdDto,
    @UploadedFiles()
    files: {
      logo?: Express.Multer.File[];
      updatedLogo?: Express.Multer.File[];
      image?: Express.Multer.File[];
    },
    @User() user: UserDocument,
  ) {
    const file =
      files?.logo?.[0] || files?.updatedLogo?.[0] || files?.image?.[0];
    if (!file) {
      throw new BadRequestException('Brand logo file is required');
    }
    return await this.brandsService.updateBrandLogo(params.id, file, user);
  }

  @Get('')
  async getBrands(@Query() query: QueryDto) {
    return await this.brandsService.getBrands(query);
  }

  @Get(':id')
  async getBrandById(@Param(IdPipe) params: MongoIdDto) {
    return await this.brandsService.getBrandById(params.id);
  }

  @Delete(':id')
  @Auth([RoleEnum.admin])
  async deleteBrand(
    @Param(IdPipe) params: MongoIdDto,
    @User() user: UserDocument,
    @Query() query: DeleteQueryDto,
  ) {
    return await this.brandsService.deleteBrand(params.id, user, query);
  }
}
