import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class LoginAuthDto {
  @IsString()
  @IsNotEmpty({ message: 'กรุณากรอกชื่อผู้ใข้' })
  @MaxLength(100, { message: 'ชื่อสินค้าห้ามเกิน 100 ตัวอักษร' })
  username: string;

  @IsNotEmpty({ message: 'กรุณากรอกรหัสผ่าน' })
  password: string;
}
