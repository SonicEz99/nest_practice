import { IsNotEmpty, IsNumber, IsString, MaxLength } from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty({ message: 'กรุณากรอกชื่อผู้ใข้' })
  @MaxLength(100, { message: 'ชื่อสินค้าห้ามเกิน 100 ตัวอักษร' })
  productName: string;

  @IsNumber()
  @IsNotEmpty({ message: 'กรุณากรอกจำนวนสินค้า' })
  productQty: number;
}
