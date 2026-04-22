import { Injectable, NotFoundException, BadRequestException, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book, BookStatus } from '../entities/book.entity';
import { User, UserRole } from '../entities/user.entity';
import { BorrowHistory } from '../entities/borrow-history.entity';
import { Category } from '../entities/category.entity';
import { BorrowBookDto } from './dto/borrow-book.dto';
import { CreateBookDto } from './dto/create-book.dto';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private bookRepository: Repository<Book>,
    @InjectRepository(BorrowHistory)
    private borrowHistoryRepository: Repository<BorrowHistory>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  async create(createBookDto: CreateBookDto, user: User): Promise<Book> {
    // Only admin and librarian can create books
    if (![UserRole.ADMIN, UserRole.LIBRARIAN].includes(user.role)) {
      throw new UnauthorizedException('Chỉ Admin hoặc Thủ thư mới có quyền thêm sách');
    }

    // Check if ISBN already exists
    const existingIsbn = await this.bookRepository.findOne({ where: { isbn: createBookDto.isbn } });
    if (existingIsbn) {
      throw new ConflictException('Mã ISBN đã được sử dụng');
    }

    const category = await this.categoryRepository.findOne({
      where: { id: createBookDto.categoryId },
    });

    if (!category) {
      throw new NotFoundException('Danh mục với mã đã nhập không tồn tại');
    }

    const book = this.bookRepository.create({
      ...createBookDto,
      category,
      status: BookStatus.AVAILABLE,
    });

    return this.bookRepository.save(book);
  }

  async findAll(): Promise<Book[]> {
    return this.bookRepository.find({
      relations: ['category'],
    });
  }

  async findOne(id: number): Promise<Book> {
    const book = await this.bookRepository.findOne({
      where: { id },
      relations: ['category'],
    });
    if (!book) {
      throw new NotFoundException('Sách không tồn tại trong hệ thống');
    }
    return book;
  }

  async borrowBook(id: number, user: User, borrowBookDto: BorrowBookDto): Promise<Book> {
    const book = await this.findOne(id);

    if (book.status !== BookStatus.AVAILABLE) {
      throw new BadRequestException('Sách hiện không có sẵn để mượn');
    }

    // Create borrow history record
    const borrowHistory = this.borrowHistoryRepository.create({
      user,
      book,
      notes: borrowBookDto.notes,
    });

    // Update book status
    book.status = BookStatus.BORROWED;
    
    await this.borrowHistoryRepository.save(borrowHistory);
    return this.bookRepository.save(book);
  }

  async returnBook(id: number, user: User): Promise<Book> {
    const book = await this.findOne(id);

    if (book.status !== BookStatus.BORROWED) {
      throw new BadRequestException('Sách này chưa ở trạng thái mượn, không thể trả');
    }

    // Find active borrow record
    const borrowRecord = await this.borrowHistoryRepository.findOne({
      where: {
        book: { id },
        user: { id: user.id },
        isReturned: false,
      },
    });

    if (!borrowRecord) {
      throw new BadRequestException('Bạn chưa mượn cuốn sách này');
    }

    // Update borrow record
    borrowRecord.isReturned = true;
    borrowRecord.returnDate = new Date();

    // Update book status
    book.status = BookStatus.AVAILABLE;

    await this.borrowHistoryRepository.save(borrowRecord);
    return this.bookRepository.save(book);
  }

  async findByCategory(categoryId: number): Promise<Book[]> {
    const books = await this.bookRepository.find({
      where: { category: { id: categoryId } },
      relations: ['category'],
    });

    if (!books || books.length === 0) {
      throw new NotFoundException('Danh mục này chưa có sách nào');
    }

    return books;
  }

  async updateBookStatus(id: number, status: BookStatus, user: User): Promise<Book> {
    // Only admin and librarian can mark books as destroyed
    if (![UserRole.ADMIN, UserRole.LIBRARIAN].includes(user.role)) {
      throw new UnauthorizedException('Chỉ Admin hoặc Thủ thư mới có quyền cập nhật trạng thái sách');
    }

    const book = await this.findOne(id);
    book.status = status;
    return this.bookRepository.save(book);
  }

  async remove(id: number): Promise<void> {
    const book = await this.findOne(id);
    await this.bookRepository.remove(book);
  }
}
