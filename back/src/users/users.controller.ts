import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { AuthUserDto } from '../auth/dto/auth-user.dto';
import { ProfileDto } from './dto/profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { User } from './entities/user.entity';
import { UsersService } from './users.service';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Patch('me')
  async updateMe(
    @Body() dto: UpdateProfileDto,
    @CurrentUser() user: User,
  ): Promise<AuthUserDto> {
    const updated = await this.usersService.updateUser(user, dto);
    return AuthUserDto.fromEntity(updated);
  }

  @Public()
  @Get(':username')
  findProfile(@Param('username') username: string): Promise<ProfileDto> {
    return this.usersService.findProfile(username);
  }
}
