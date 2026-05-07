import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService,
    private userService: UsersService,
  ) {}

  async validateUser(username: string, password: string) {
    const user = await this.userService.findByUsername(username);

    if (!user) return null;

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) return null;

    return user;
  }
  async login(user: any) {
    const { username, password } = user;

    const validUser = await this.userService.findByUsername(username);
    if (!validUser) {
      throw new UnauthorizedException('User not found');
    }

    const isMatch = await bcrypt.compare(password, validUser.password);

    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      sub: validUser.id,
      username: validUser.username,
    };

    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }

  async register(email: string, username: string, pass: string) {
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(pass, salt);

    const user = await this.prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
      },
    });

    const { password, ...result } = user;
    return result;
  }
}
