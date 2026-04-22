import { Controller, Get, Res, Redirect } from '@nestjs/common';
import { Response } from 'express';
import { join } from 'path';
import * as fs from 'fs';

@Controller()
export class AppController {
  @Get()
  @Redirect('/index.html', 302)
  getIndex() {
    // Redirect root to index.html
  }

  @Get('index.html')
  getLoginPage(@Res() res: Response) {
    const indexPath = join(__dirname, '..', '..', 'public', 'index.html');
    return res.sendFile(indexPath);
  }

  @Get('login')
  getLogin(@Res() res: Response) {
    const indexPath = join(__dirname, '..', '..', 'public', 'index.html');
    return res.sendFile(indexPath);
  }

  @Get('dashboard.html')
  getDashboard(@Res() res: Response) {
    const dashboardPath = join(__dirname, '..', '..', 'public', 'dashboard.html');
    if (fs.existsSync(dashboardPath)) {
      return res.sendFile(dashboardPath);
    }
    // If dashboard doesn't exist, serve a placeholder
    return res.send('<h1>Dashboard</h1><p>Trang dashboard sẽ được tạo sau.</p><a href="/">Quay lại đăng nhập</a>');
  }
}
