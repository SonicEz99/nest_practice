import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product) private productRepository: Repository<Product>,
  ) {}

  async create(createProductDto: CreateProductDto, userId: string) {
    try {
      const newProduct = this.productRepository.create({
        ...createProductDto,
        userId,
      });
      return await this.productRepository.save(newProduct);
    } catch (error) {
      console.error('Error creating product:', error);
      throw new InternalServerErrorException(
        `ไม่สามารถสร้างสินค้าได้: ${error.message}`,
      );
    }
  }

  async findAll(page = 1, limit = 5) {
    try {
      const [items, total] = await this.productRepository.findAndCount({
        skip: (page - 1) * limit,
        take: limit,
      });

      return {
        status: true,
        message: 'success',
        data: items,
        page,
        total,
      };
    } catch (error) {
      console.error('Error fetching products:', error);
      throw new InternalServerErrorException(
        `ไม่สามารถดึงสินค้าทั้งหมดได้: ${error.message}`,
      );
    }
  }

  findOne(id: string) {
    try {
      const items = this.productRepository.findOneBy({ productId: String(id) });
      return {
        status: true,
        message: 'success',
        data: items,
      };
    } catch (error) {
      console.error('Error fetching product by id:', error);
      throw new InternalServerErrorException(
        `ไม่สามารถดึงสินค้าตามIDได้: ${error.message}`,
      );
    }
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    try {
      // Wait for update to complete
      await this.productRepository.update(
        { productId: String(id) },
        updateProductDto,
      );

      // Wait for the updated product to be retrieved
      const item = await this.productRepository.findOneBy({
        productId: String(id),
      });

      return {
        status: true,
        message: 'success',
        data: item,
      };
    } catch (error) {
      console.error('Error updating product:', error);
      throw new InternalServerErrorException(
        `ไม่สามารถแก้ไขสินค้าได้: ${error.message}`,
      );
    }
  }

  async remove(id: string) {
    try {
      await this.productRepository.delete({ productId: String(id) });
      return {
        status: true,
        message: 'success',
      };
    } catch (error) {
      console.error('Error deleting product:', error);
      throw new InternalServerErrorException(
        `ไม่สามารถลบสินค้าได้: ${error.message}`,
      );
    }
  }
}
