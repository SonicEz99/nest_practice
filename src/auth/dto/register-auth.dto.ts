import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateAuthDto {
  @IsString()
  @IsNotEmpty({ message: 'กรุณากรอกชื่อผู้ใข้' })
  @MaxLength(100, { message: 'ชื่อห้ามเกิน 100 ตัวอักษร' })
  username: string;

  @IsNotEmpty({ message: 'กรุณากรอกรหัสผ่าน' })
  password: string;
  isActive: boolean;
}
