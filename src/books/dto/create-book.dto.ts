import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';

export class CreateBookDto {
  @ApiProperty({ description: 'Tiêu đề sách' })
  @IsString({ message: 'Tiêu đề sách phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Tiêu đề sách không được để trống' })
  title: string;

  @ApiProperty({ description: 'Tên tác giả' })
  @IsString({ message: 'Tên tác giả phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Tên tác giả không được để trống' })
  author: string;

  @ApiProperty({ description: 'Mã ISBN của sách' })
  @IsString({ message: 'Mã ISBN phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Mã ISBN không được để trống' })
  isbn: string;

  @ApiProperty({ description: 'Mô tả về sách', required: false })
  @IsString({ message: 'Mô tả phải là chuỗi ký tự' })
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Mã danh mục của sách' })
  @IsNumber({}, { message: 'Mã danh mục phải là kiểu số' })
  @IsNotEmpty({ message: 'Mã danh mục không được để trống' })
  categoryId: number;
}
