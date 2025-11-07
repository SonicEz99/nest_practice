import { Injectable } from '@nestjs/common';
import { CreateAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Auth } from './entities/auth.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import {
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
// Use dynamic import for `uuid` at runtime to avoid require() on ESM-only package inside CommonJS

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Auth) private authRepository: Repository<Auth>,
    @InjectRepository(RefreshToken)
    private refreshTokenRepository: Repository<RefreshToken>,
    private jwtService: JwtService,
  ) {}
  async register(createAuthDto: CreateAuthDto): Promise<Auth> {
    try {
      const { username, password, isActive } = createAuthDto;
      const hashedPassword: string = await bcrypt.hash(password, 10);
      const newUser = this.authRepository.create({
        username,
        password: hashedPassword,
        isActive,
      });
      return await this.authRepository.save(newUser);
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('ไม่สามารถสมัครผู้ใช้ได้');
    }
  }

  async sighIn(loginAuthDto: LoginAuthDto) {
    const { username, password } = loginAuthDto;

    const user = await this.authRepository.findOne({ where: { username } });

    if (!user) {
      throw new UnauthorizedException('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      throw new UnauthorizedException('รหัสผ่านไม่ถูกต้อง');
    }

    //Generate JWT
    const token = this.generateUserTokens(String(user.userId));
    return {
      accessToken: (await token).accessToken,
      refreshToken: (await token).refreshToken,
      userId: user.userId,
    };
  }

  async refreshTokens(oldRefreshToken: string) {
    const tokenEntity = await this.refreshTokenRepository.findOne({
      where: { token: oldRefreshToken },
    });
    if (!tokenEntity || tokenEntity.expiryDate < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const { v4: uuidv4 } = await import('uuid');
    const newRefreshToken = uuidv4();
    await this.refreshTokenRepository.update(
      { token: oldRefreshToken },
      { token: newRefreshToken },
    );

    const accessToken = this.jwtService.sign(
      { userId: tokenEntity.userId },
      { expiresIn: '1h' },
    );

    return { accessToken, refreshToken: newRefreshToken };
  }

  async generateUserTokens(userId: string) {
    const accessToken = this.jwtService.sign({ userId }, { expiresIn: '1h' });
    const { v4: uuidv4 } = await import('uuid');
    const refreshToken = uuidv4();
    await this.storeRefreshToken(userId, refreshToken);

    return {
      accessToken,
      refreshToken,
    };
  }

  async storeRefreshToken(userId: string, refreshToken: string) {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 7); // Set expiry date to 7 days from now

    const existingToken = await this.refreshTokenRepository.findOne({
      where: { userId: userId },
    });

    if (!existingToken) {
      await this.refreshTokenRepository.save({
        userId,
        token: refreshToken,
        expiryDate,
      });
      return;
    }

    await this.refreshTokenRepository.update(
      { userId: userId },
      { expiryDate: expiryDate, token: refreshToken },
    );
  }
}
