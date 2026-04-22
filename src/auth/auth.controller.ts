import { Controller, Post, Body, ValidationPipe } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthCredentialsDto } from './dto/auth-credentials.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiBody,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiCreatedResponse,
  ApiOkResponse
} from '@nestjs/swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('/signup')
  @ApiOperation({ 
    summary: 'Đăng ký tài khoản mới',
    description: 'Tạo tài khoản người dùng mới với vai trò được chỉ định'
  })
  @ApiBody({ type: CreateUserDto })
  @ApiCreatedResponse({ 
    description: 'Tạo tài khoản thành công',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'User registration successful'
        }
      }
    }
  })
  @ApiBadRequestResponse({ 
    description: 'Dữ liệu đầu vào không hợp lệ (username đã tồn tại, định dạng mật khẩu không hợp lệ, v.v.)',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Tên người dùng đã được sử dụng' },
        error: { type: 'string', example: 'Unauthorized' }
      }
    }
  })
  async signUp(@Body(ValidationPipe) createUserDto: CreateUserDto) {
    await this.authService.signUp(createUserDto);
    return { message: 'Đăng ký thành công! Vui lòng đăng nhập.' };
  }

  @Post('/signin')
  @ApiOperation({ 
    summary: 'Đăng nhập',
    description: 'Xác thực người dùng và trả về JWT token'
  })
  @ApiBody({ type: AuthCredentialsDto })
  @ApiOkResponse({ 
    description: 'Đăng nhập thành công',
    schema: {
      type: 'object',
      properties: {
        accessToken: {
          type: 'string',
          example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
        }
      }
    }
  })
  @ApiUnauthorizedResponse({ 
    description: 'Thông tin đăng nhập không chính xác',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 401 },
        message: { type: 'string', example: 'Thông tin đăng nhập không chính xác' },
        error: { type: 'string', example: 'Unauthorized' }
      }
    }
  })
  signIn(
    @Body(ValidationPipe) authCredentialsDto: AuthCredentialsDto,
  ): Promise<{ accessToken: string }> {
    return this.authService.signIn(authCredentialsDto);
  }
}
