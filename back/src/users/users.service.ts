import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

export type CreateUserData = Pick<
  User,
  'name' | 'username' | 'email' | 'bio'
> & { passwordHash: string };

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  findById(id: number): Promise<User | null> {
    return this.usersRepository.findOneBy({ id });
  }

  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email })
      .getOne();
  }

  findByEmailOrUsername(
    email: string,
    username: string,
  ): Promise<Pick<User, 'email' | 'username'>[]> {
    return this.usersRepository.find({
      select: { id: true, email: true, username: true },
      where: [{ email }, { username }],
    });
  }

  async create({ passwordHash, ...data }: CreateUserData): Promise<User> {
    const user = this.usersRepository.create({
      ...data,
      password: passwordHash,
    });
    const saved = await this.usersRepository.save(user);
    return this.usersRepository.findOneByOrFail({ id: saved.id });
  }
}
