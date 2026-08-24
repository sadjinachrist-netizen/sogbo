import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User } from '../users/user.entity';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const AfricasTalking = require('africastalking');

@Injectable()
export class AuthService {
  private sms: any;

  constructor(
    @InjectRepository(User)
    private usersRepo: Repository<User>,
    private jwtService: JwtService,
    private config: ConfigService,
  ) {
    const at = AfricasTalking({
      username: this.config.get('AT_USERNAME'),
      apiKey: this.config.get('AT_API_KEY'),
    });
    this.sms = at.SMS;
  }

  async sendOtp(dto: SendOtpDto) {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    let user = await this.usersRepo.findOne({ where: { phone: dto.phone } });

    if (!user) {
      user = this.usersRepo.create({ phone: dto.phone });
    }

    user.otpCode = otp;
    user.otpExpiresAt = expiresAt;
    await this.usersRepo.save(user);

    if (this.config.get('NODE_ENV') === 'development') {
      console.log(`OTP pour ${dto.phone}: ${otp}`);
      return { message: 'OTP envoyé (voir console en dev)', phone: dto.phone };
    }

    await this.sms.send({
      to: [dto.phone],
      message: `Votre code SOGBO est : ${otp}. Valable 10 minutes.`,
      from: this.config.get('AT_SENDER_ID'),
    });

    return { message: 'OTP envoyé par SMS', phone: dto.phone };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const user = await this.usersRepo.findOne({ where: { phone: dto.phone } });

    if (!user) throw new UnauthorizedException('Numéro introuvable');

    if (!user.otpCode || user.otpCode !== dto.otp) {
      throw new BadRequestException('Code OTP invalide');
    }

    if (!user.otpExpiresAt || new Date() > user.otpExpiresAt) {
      throw new BadRequestException('Code OTP expiré');
    }

    user.isVerified = true;
    user.otpCode = null;
    user.otpExpiresAt = null;
    await this.usersRepo.save(user);

    const token = this.jwtService.sign({
      sub: user.id,
      phone: user.phone,
      role: user.role,
    });

    return {
      accessToken: token,
      user: {
        id: user.id,
        phone: user.phone,
        role: user.role,
        isVerified: user.isVerified,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }
}