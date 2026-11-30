import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from '../comments/entities/comment.entity';
import { findOrFail } from '../common/find-or-fail';
import { likePattern } from '../common/sql';
import { Topic } from '../topics/entities/topic.entity';
import { ProfileDto } from './dto/profile.dto';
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
    @InjectRepository(Topic)
    private readonly topicsRepository: Repository<Topic>,
    @InjectRepository(Comment)
    private readonly commentsRepository: Repository<Comment>,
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

  findByIdOrFail(id: number): Promise<User> {
    return findOrFail(this.usersRepository, { id }, 'Usuário não encontrado');
  }

  findByUsernameOrFail(username: string): Promise<User> {
    return findOrFail(
      this.usersRepository,
      { username: username.toLowerCase() },
      'Usuário não encontrado',
    );
  }

  async findProfile(username: string): Promise<ProfileDto> {
    const user = await this.findByUsernameOrFail(username);
    const [topicsCount, commentsCount] = await Promise.all([
      this.topicsRepository.countBy({ userId: user.id }),
      this.commentsRepository.countBy({ userId: user.id }),
    ]);
    return ProfileDto.fromEntity(user, { topicsCount, commentsCount });
  }

  searchUser(
    q: string | null | undefined,
    offset: number,
    limit: number,
  ): Promise<[User[], number]> {
    const qb = this.usersRepository
      .createQueryBuilder('user')
      .orderBy('user.created_at', 'DESC')
      .addOrderBy('user.id', 'DESC')
      .skip(offset)
      .take(limit);
    if (q) {
      qb.where(
        '(user.name ILIKE :q OR user.username ILIKE :q OR user.email ILIKE :q)',
        { q: likePattern(q) },
      );
    }
    return qb.getManyAndCount();
  }

  async updateUser(
    user: User,
    changes: Partial<
      Pick<User, 'name' | 'bio' | 'avatarUrl' | 'type' | 'suspendedAt'>
    >,
  ): Promise<User> {
    const defined = Object.fromEntries(
      Object.entries(changes).filter(([, value]) => value !== undefined),
    );
    if (Object.keys(defined).length > 0) {
      await this.usersRepository.update({ id: user.id }, defined);
    }
    return this.usersRepository.findOneByOrFail({ id: user.id });
  }

  async createUser({ passwordHash, ...data }: CreateUserData): Promise<User> {
    const user = this.usersRepository.create({
      ...data,
      password: passwordHash,
    });
    const saved = await this.usersRepository.save(user);
    return this.usersRepository.findOneByOrFail({ id: saved.id });
  }
}
