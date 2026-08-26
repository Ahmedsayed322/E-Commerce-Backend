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
import { CategoryService } from './category.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { RoleEnum } from '../../common/enum/role.enum';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { multerCloud } from '../../common/utils/multer/multer.utils';
import { createCategoryDto, updateCategoryDto } from './dto/Category.dto';
import { User } from '../../common/decorators/user.decorator';
import { type UserDocument } from '../../DB/models/user.model';
import { DeleteQueryDto } from '../products/dto/product.dto';
import { MongoIdDto } from '../brands/dto/brands.dto';
import { IdPipe } from '../../common/pipes/id.pipe';

@Controller('api/category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @Auth([RoleEnum.admin])
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'image', maxCount: 1 },
        { name: 'file', maxCount: 1 },
      ],
      multerCloud({ isDiskStorage: false }),
    ),
  )
  async createCategory(
    @Body() body: createCategoryDto,
    @UploadedFiles()
    files: {
      image?: Express.Multer.File[];
      file?: Express.Multer.File[];
    },
    @User() user: UserDocument,
  ) {
    const file = files?.image?.[0] || files?.file?.[0];
    if (!file) {
      throw new BadRequestException('Category image file is required');
    }
    return await this.categoryService.createCategory(body, file, user);
  }

  @Get()
  async getCategories(@Query() query: any) {
    return await this.categoryService.getCategories(query);
  }

  @Get(':id')
  async getCategoryById(@Param(IdPipe) params: MongoIdDto) {
    return await this.categoryService.getCategoryById(params.id);
  }

  @Patch(':id')
  @Auth([RoleEnum.admin])
  async updateCategory(
    @Param(IdPipe) params: MongoIdDto,
    @Body() body: updateCategoryDto,
    @User() user: UserDocument,
  ) {
    return await this.categoryService.updateCategory(params.id, body, user);
  }

  @Patch(':id/image')
  @Auth([RoleEnum.admin])
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'image', maxCount: 1 },
        { name: 'updatedImage', maxCount: 1 },
      ],
      multerCloud({ isDiskStorage: false }),
    ),
  )
  async updateCategoryImage(
    @Param(IdPipe) params: MongoIdDto,
    @UploadedFiles()
    files: {
      image?: Express.Multer.File[];
      updatedImage?: Express.Multer.File[];
    },
    @User()
    user: UserDocument,
  ) {
    const image = files?.image?.[0] || files?.updatedImage?.[0];
    if (!image) {
      throw new BadRequestException('Category image file is required');
    }
    return await this.categoryService.updateCategoryImage(
      params.id,
      user,
      image,
    );
  }

  @Delete(':id')
  @Auth([RoleEnum.admin])
  async deleteCategory(
    @Param() params: MongoIdDto,
    @User() user: UserDocument,
    @Query() query: DeleteQueryDto,
  ) {
    return await this.categoryService.deleteCategory(params.id, user, query);
  }
}
