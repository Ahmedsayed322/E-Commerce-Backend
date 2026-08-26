import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  NotImplementedException,
} from '@nestjs/common';
import {
  createProductDto,
  DeleteQueryDto,
  updateProductDto,
} from './dto/product.dto';
import { UserDocument } from '../../DB/models/user.model';
import { ProductRepo } from '../../repositories/product.repo';
import { CategoryRepo } from '../../repositories/category.repo';
import { BrandRepo } from '../../repositories/brand.repo';
import { S3Service } from '../../common/service/s3/s3.service';
import { randomUUID } from 'crypto';
import { ProductDocument } from '../../DB/models/product.model';
import { successfulResponse } from '../../common/utils/response/successResponse';
import { Types } from 'mongoose';
import { QueryDto } from '../brands/dto/brands.dto';
import { WishlistRepo } from '../../repositories/wishlist.repo';
import { wishlistDocument } from '../../DB/models/wishlist.model';

@Injectable()
export class ProductsService {
  constructor(
    private readonly productRepo: ProductRepo,
    private readonly categoryRepo: CategoryRepo,
    private readonly brandRepo: BrandRepo,
    private readonly s3: S3Service,
    private readonly wishlist: WishlistRepo,
  ) {}
  async createProduct(
    body: createProductDto,
    user: UserDocument,
    files: {
      main_image?: Express.Multer.File[];
      mainImage?: Express.Multer.File[];
      sub_images?: Express.Multer.File[];
      images?: Express.Multer.File[];
    },
  ) {
    const {
      title,
      brand,
      category,
      discount = 0,
      price,
      stock,
      description,
    } = body;
    const isExist = await this.productRepo.findOne({
      title,
    });
    if (isExist) throw new ConflictException('product already exist');
    if (
      !(await this.categoryRepo.findById(
        Types.ObjectId.createFromHexString(category),
      ))
    ) {
      throw new NotFoundException('category not found');
    }
    if (brand) {
      if (
        !(await this.brandRepo.findById(
          Types.ObjectId.createFromHexString(brand),
        ))
      ) {
        throw new NotFoundException('brand not found');
      }
    }

    const mainFile = files?.main_image?.[0] || (files as any)?.mainImage?.[0];
    const subFiles = (files?.sub_images || (files as any)?.images || []) as Express.Multer.File[];

    if (!mainFile) {
      throw new BadRequestException('Main product image (main_image) is required');
    }

    let main = '';
    let sub: string[] = [];

    try {
      main = await this.s3.uploadFile({
        file: mainFile,
        key: `${randomUUID()}`,
        subFolder: `${title}/main`,
        baseFolder: 'products',
      });

      if (subFiles && subFiles.length > 0) {
        sub = await this.s3.uploadFiles({
          files: subFiles,
          subFolder: `${title}/sub`,
          baseFolder: 'products',
        });
      }
    } catch (uploadErr) {
      throw new InternalServerErrorException('failed to upload product images to storage');
    }

    let product: ProductDocument;
    try {
      product = await this.productRepo.create({
        title,
        brand: brand ? Types.ObjectId.createFromHexString(brand) : undefined,
        stock,
        category: Types.ObjectId.createFromHexString(category),
        description,
        discount,
        images: sub,
        mainImage: main.startsWith('http')
          ? main
          : `${main}`,
        price,
        updatedBy: user._id,
      });
    } catch (e) {
      if (main || sub.length) {
        try {
          await this.s3.deleteFiles([...sub, ...(main ? [main] : [])]);
        } catch {}
      }
      throw new InternalServerErrorException('failed to create a product');
    }
    return successfulResponse('product has been created', 201, { product });
  }

  async getProducts(query: QueryDto) {
    const products = await this.productRepo.paginate({
      limit: query.limit,
      page: query.page,
      search: query.search
        ? {
            $or: [
              { name: { $regex: query.search, $options: 'i' } },
              {
                description: {
                  $regex: query.search,
                  $options: 'i',
                },
              },
            ],
          }
        : {},
    });
    return successfulResponse('products fetched successfully', 200, {
      products,
    });
  }

  async getProductById(id: Types.ObjectId) {
    const product = await this.productRepo.findById(id);
    if (!product) throw new NotFoundException('product not found.');
    return successfulResponse('product retrieved successfully', 200, {
      product,
    });
  }

  async updateProduct(
    id: Types.ObjectId,
    body: updateProductDto,
    user: UserDocument,
  ) {
    const mdId = id;
    const doc = await this.productRepo.findById(mdId);
    if (!doc) throw new NotFoundException('product not found');
    if (body.price !== undefined) doc.price = body.price;

    if (body.stock !== undefined) doc.stock = body.stock;

    if (body.discount !== undefined) doc.discount = body.discount;

    if (body.title !== undefined) doc.title = body.title;

    if (body.description !== undefined) doc.description = body.description;

   

    if (body.category !== undefined) {
      const categoryId = Types.ObjectId.createFromHexString(body.category);
      const isExist = await this.categoryRepo.findById(categoryId);
      if (!isExist) throw new NotFoundException('category not found');
      doc.category = categoryId;
    }
    if (body.brand !== undefined) {
      const brandId = Types.ObjectId.createFromHexString(body.brand);
      const isExist = await this.brandRepo.findById(brandId);
      if (!isExist) throw new NotFoundException('brand not found');
      doc.brand = brandId;
    }
    await doc.save();
    return successfulResponse('product images updated successfully', 200, {
      product: doc,
    });
  }

  async updateProductImages(
    id: Types.ObjectId,
    files: {
      main_image?: Express.Multer.File[];
      mainImage?: Express.Multer.File[];
      sub_images?: Express.Multer.File[];
      images?: Express.Multer.File[];
    },
  ) {
    const mainFile = files?.main_image?.[0] || files?.mainImage?.[0];
    const subFiles = (files?.sub_images || files?.images || []) as Express.Multer.File[];

    if (!mainFile && (!subFiles || subFiles.length === 0))
      throw new BadRequestException('Please provide images to update');
    const product = await this.productRepo.findById(id);

    if (!product) {
      throw new NotFoundException('Product not found.');
    }
    let mainImage = product.mainImage;
    let images = product.images ?? [];
    const oldKeysToDelete: string[] = [];

    if (mainFile) {
      try {
        oldKeysToDelete.push(product.mainImage);
        mainImage = await this.s3.uploadFile({
          file: mainFile,
          key: `${randomUUID()}`,
          subFolder: `${product.title}/main`,
          baseFolder: 'products',
        });
      } catch {
        throw new InternalServerErrorException(
          'Failed to update product main image',
        );
      }
    }

    if (subFiles && subFiles.length > 0) {
      try {
        oldKeysToDelete.push(...(product.images ?? []));
        images = await this.s3.uploadFiles({
          files: subFiles,
          subFolder: `${product.title}/sub`,
          baseFolder: 'products',
        });
      } catch {
        throw new InternalServerErrorException(
          'Failed to update product sub-images',
        );
      }
    }
    const updatedProduct = await this.productRepo.updateOne(
      { _id: id },
      {
        mainImage,
        images,
      },
    );

    if (oldKeysToDelete.length) {
      await this.s3.deleteFiles(oldKeysToDelete);
    }

    return successfulResponse('product images updated successfully', 200, {
      product: updatedProduct,
    });
  }

  async deleteProduct(
    id: Types.ObjectId,
    user: UserDocument,
    query: DeleteQueryDto,
  ) {
    if (query.method === 'hard') {
      const product = await this.productRepo.deleteOne({
        _id: id,
      });
      if (!product) throw new NotFoundException('Product Not Found');
      await this.s3.deleteFiles([product.mainImage, ...product.images]);
      return successfulResponse(
        'product has been deleted(hard) successfully',
        200,
        { product },
      );
    } else if (query.method === 'soft') {
      const product = await this.productRepo.softDeleteOne(
        {
          _id: id,
        },
        user._id,
      );
      return successfulResponse(
        'product has been deleted(soft) successfully',
        200,
        { product },
      );
    }
  }
}
