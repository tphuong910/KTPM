import { IsString, MinLength, MaxLength, Matches, IsEmail, IsOptional, IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../entities/user.entity';

export class UpdateUserDto {
  @ApiProperty({ description: 'Tên đăng nhập (4-20 ký tự)', required: false })
  @IsOptional()
  @IsString({ message: 'Tên người dùng phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Tên người dùng không được để trống' })
  @MinLength(4, { message: 'Tên người dùng phải có ít nhất 4 ký tự' })
  @MaxLength(20, { message: 'Tên người dùng không được vượt quá 20 ký tự' })
  username?: string;

  @ApiProperty({ description: 'Mật khẩu (8-32 ký tự, cần có chữ hoa, số, ký tự đặc biệt)', required: false })
  @IsOptional()
  @IsString({ message: 'Mật khẩu phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Mật khẩu không được để trống' })
  @MinLength(8, { message: 'Mật khẩu phải có ít nhất 8 ký tự' })
  @MaxLength(32, { message: 'Mật khẩu không được vượt quá 32 ký tự' })
  @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message: 'Mật khẩu quá yếu (cần chứa chữ hoa, số, ký tự đặc biệt)',
  })
  password?: string;

  @ApiProperty({ description: 'Địa chỉ email', required: false })
  @IsOptional()
  @IsEmail({}, { message: 'Email không hợp lệ, vui lòng nhập đúng định dạng' })
  email?: string;

  @ApiProperty({ enum: UserRole, description: 'Vai trò người dùng (ADMIN, LIBRARIAN, USER)', required: false })
  @IsOptional()
  @IsEnum(UserRole, { message: 'Vai trò không hợp lệ, chỉ chấp nhận: ADMIN, LIBRARIAN, USER' })
  role?: UserRole;
}
