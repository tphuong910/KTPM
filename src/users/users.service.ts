import { Injectable, NotFoundException, ConflictException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async createUser(createUserDto: CreateUserDto): Promise<User> {
    const { username, password, email } = createUserDto;

    // Check if username already exists
    const existingUsername = await this.userRepository.findOne({ where: { username } });
    if (existingUsername) {
      throw new ConflictException('Tên người dùng đã được sử dụng');
    }

    // Check if email already exists
    const existingEmail = await this.userRepository.findOne({ where: { email } });
    if (existingEmail) {
      throw new ConflictException('Email đã được sử dụng');
    }

    // Hash password
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user with default role
    const user = this.userRepository.create({
      username,
      password: hashedPassword,
      email,
      role: UserRole.USER,
    });

    try {
      await this.userRepository.save(user);
      delete user.password; // Remove password from response
      return user;
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT') {
        throw new ConflictException('Tên người dùng đã được sử dụng');
      }
      throw error;
    }
  }

  async updateUser(id: number, updateUserDto: UpdateUserDto, currentUser: User): Promise<User> {
    // Only admin can update users
    if (currentUser.role !== UserRole.ADMIN) {
      throw new UnauthorizedException('Chỉ quản trị viên (Admin) mới có quyền cập nhật thông tin người dùng');
    }

    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại trong hệ thống');
    }

    // Check if new username already exists (if updating username)
    if (updateUserDto.username && updateUserDto.username !== user.username) {
      const existingUsername = await this.userRepository.findOne({ where: { username: updateUserDto.username } });
      if (existingUsername) {
        throw new ConflictException('Tên người dùng đã được sử dụng');
      }
    }

    // Check if new email already exists (if updating email)
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingEmail = await this.userRepository.findOne({ where: { email: updateUserDto.email } });
      if (existingEmail) {
        throw new ConflictException('Email đã được sử dụng');
      }
    }

    if (updateUserDto.password) {
      const salt = await bcrypt.genSalt();
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, salt);
    }

    Object.assign(user, updateUserDto);

    await this.userRepository.save(user);
    delete user.password; // Remove password from response
    return user;
  }

  async disableUser(id: number, currentUser: User): Promise<User> {
    // Only admin and librarian can disable users
    if (![UserRole.ADMIN, UserRole.LIBRARIAN].includes(currentUser.role)) {
      throw new UnauthorizedException('Chỉ Admin hoặc Thủ thư (Librarian) mới có quyền vô hiệu hoá tài khoản');
    }

    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại trong hệ thống');
    }

    // Prevent disabling admin users if current user is librarian
    if (user.role === UserRole.ADMIN && currentUser.role === UserRole.LIBRARIAN) {
      throw new UnauthorizedException('Thủ thư không có quyền vô hiệu hoá tài khoản quản trị viên');
    }

    user.isActive = false;
    await this.userRepository.save(user);
    delete user.password; // Remove password from response
    return user;
  }

  async findOne(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại trong hệ thống');
    }
    delete user.password;
    return user;
  }

  async findAll(): Promise<User[]> {
    const users = await this.userRepository.find();
    return users.map(user => {
      delete user.password;
      return user;
    });
  }

  async updateProfilePicture(userId: number, profilePicturePath: string): Promise<User> {
    const user = await this.findOne(userId);
    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại trong hệ thống');
    }

    user.profilePicture = profilePicturePath;
    return this.userRepository.save(user);
  }
}
