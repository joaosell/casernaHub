import { hash } from 'bcryptjs';
import { In, type EntityManager } from 'typeorm';
import { BCRYPT_ROUNDS } from '../../auth/auth.constants';
import { Category } from '../../categories/entities/category.entity';
import { CommentVote } from '../../comments/entities/comment-vote.entity';
import { Comment } from '../../comments/entities/comment.entity';
import { VoteType } from '../../common/enums/vote-type.enum';
import { Favorite } from '../../favorites/entities/favorite.entity';
import { TopicCategory } from '../../topics/entities/topic-category.entity';
import { TopicVote } from '../../topics/entities/topic-vote.entity';
import { Topic } from '../../topics/entities/topic.entity';
import { User } from '../../users/entities/user.entity';
import { UserType } from '../../users/enums/user-type.enum';

export const DEMO_PASSWORD = 'Caserna2026';

const USERS: Pick<User, 'name' | 'username' | 'email' | 'type' | 'bio'>[] = [
  {
    name: 'Administrador CasernaHub',
    username: 'admin',
    email: 'admin@casernahub.com',
    type: UserType.ADMIN,
    bio: 'Conta de administração do fórum.',
  },
  {
    name: 'Carlos Moderador',
    username: 'sgt_carlos',
    email: 'moderador@casernahub.com',
    type: UserType.MODERATOR,
    bio: 'Sargento da reserva. Moderador da comunidade.',
  },
  {
    name: 'Ana Ribeiro',
    username: 'ana_ribeiro',
    email: 'ana@casernahub.com',
    type: UserType.MEMBER,
    bio: 'Tenente temporária, serviu na Base Aérea de Canoas.',
  },
  {
    name: 'Rafael Souza',
    username: 'rafa_souza',
    email: 'rafael@casernahub.com',
    type: UserType.MEMBER,
    bio: 'Reservista de 2015, 1º BIS (Manaus). Fã de história militar.',
  },
  {
    name: 'Marcos Lima',
    username: 'marcos_lima',
    email: 'marcos@casernahub.com',
    type: UserType.MEMBER,
    bio: null,
  },
];

interface SeedTopic {
  author: string;
  title: string;
  content: string;
  categories: string[];
  hoursAgo: number;
  comments: { author: string; content: string; replyTo?: number }[];
  likes: string[];
  dislikes: string[];
}

const TOPICS: SeedTopic[] = [
  {
    author: 'rafa_souza',
    title: 'Minha primeira semana no 1º BIS',
    content:
      'Chegar em Manaus em pleno janeiro foi um choque térmico. Na primeira semana aprendi que a selva não perdoa quem esquece o repelente e que o rancho às 5h30 é sagrado.\n\nAlguém mais passou pelo período de adaptação na Amazônia? Contem como foi!',
    categories: ['Exército', 'Histórias de Caserna'],
    hoursAgo: 2,
    comments: [
      {
        author: 'ana_ribeiro',
        content:
          'Nunca servi na Amazônia, mas meu irmão diz que foi a melhor experiência da vida dele.',
      },
      {
        author: 'rafa_souza',
        content:
          'É dureza no começo, mas depois a gente se acostuma. Fala pra ele entrar no fórum!',
        replyTo: 0,
      },
      {
        author: 'sgt_carlos',
        content:
          'Servi no CIGS em 2004. O repelente é realmente equipamento de missão!',
      },
    ],
    likes: ['ana_ribeiro', 'sgt_carlos', 'marcos_lima'],
    dislikes: [],
  },
  {
    author: 'ana_ribeiro',
    title: 'Encontro da turma de 2018 da BACO',
    content:
      'Pessoal que serviu na Base Aérea de Canoas em 2018: estamos organizando um encontro para março. A ideia é um churrasco em Porto Alegre.\n\nComentem aqui quem tem interesse para fecharmos o local.',
    categories: ['Aeronáutica', 'Encontros de Turma'],
    hoursAgo: 20,
    comments: [
      {
        author: 'marcos_lima',
        content: 'Não era da turma, mas boa iniciativa! Postem fotos depois.',
      },
    ],
    likes: ['marcos_lima'],
    dislikes: [],
  },
  {
    author: 'marcos_lima',
    title: 'A FEB na tomada de Monte Castelo',
    content:
      'Em 21 de fevereiro de 1945, após várias tentativas, a Força Expedicionária Brasileira conquistou Monte Castelo, na Itália. Foi uma das ações mais marcantes da participação brasileira na Segunda Guerra Mundial.\n\nQue livros vocês recomendam sobre o tema?',
    categories: ['História militar'],
    hoursAgo: 48,
    comments: [
      {
        author: 'rafa_souza',
        content:
          'Recomendo "Depoimento de oficiais da reserva sobre a FEB". Leitura obrigatória.',
      },
      {
        author: 'ana_ribeiro',
        content: 'O museu da FEB no Rio também vale muito a visita.',
      },
    ],
    likes: ['rafa_souza', 'ana_ribeiro', 'sgt_carlos', 'admin'],
    dislikes: [],
  },
  {
    author: 'sgt_carlos',
    title: 'Fuzil IA2 x FAL: qual vocês preferiam?',
    content:
      'Quem pegou a transição do FAL para o IA2 tem opinião forte sobre isso. O FAL pesava, mas era confiável. O IA2 é mais leve e moderno.\n\nQual foi a experiência de vocês?',
    categories: ['Equipamentos', 'Exército'],
    hoursAgo: 72,
    comments: [
      {
        author: 'rafa_souza',
        content: 'Peguei só o FAL. Pesado, mas nunca me deixou na mão.',
      },
    ],
    likes: ['rafa_souza'],
    dislikes: ['marcos_lima'],
  },
];

async function upsertUsers(manager: EntityManager): Promise<Map<string, User>> {
  const passwordHash = await hash(DEMO_PASSWORD, BCRYPT_ROUNDS);
  await manager
    .createQueryBuilder()
    .insert()
    .into(User)
    .values(USERS.map((user) => ({ ...user, password: passwordHash })))
    .orIgnore()
    .execute();

  const users = await manager.findBy(User, {
    username: In(USERS.map((user) => user.username)),
  });
  return new Map(users.map((user) => [user.username, user]));
}

export async function seedDemo(
  manager: EntityManager,
): Promise<{ users: number; topics: number }> {
  const users = await upsertUsers(manager);
  if ((await manager.count(Topic)) > 0) {
    return { users: users.size, topics: 0 };
  }

  const categories = new Map(
    (await manager.find(Category)).map((category) => [category.name, category]),
  );
  const userId = (username: string) => users.get(username)!.id;
  const now = Date.now();

  for (const seed of TOPICS) {
    const createdAt = new Date(now - seed.hoursAgo * 3600_000);
    const topic = await manager.save(
      manager.create(Topic, {
        userId: userId(seed.author),
        title: seed.title,
        content: seed.content,
        createdAt,
        updatedAt: createdAt,
      }),
    );

    await manager.insert(
      TopicCategory,
      seed.categories.map((name) => ({
        topicId: topic.id,
        categoryId: categories.get(name)!.id,
      })),
    );

    const commentIds: number[] = [];
    for (const [index, comment] of seed.comments.entries()) {
      const commentAt = new Date(createdAt.getTime() + (index + 1) * 600_000);
      const saved = await manager.save(
        manager.create(Comment, {
          topicId: topic.id,
          userId: userId(comment.author),
          parentId:
            comment.replyTo === undefined ? null : commentIds[comment.replyTo],
          content: comment.content,
          createdAt: commentAt,
          updatedAt: commentAt,
        }),
      );
      commentIds.push(saved.id);
    }

    await manager.insert(TopicVote, [
      ...seed.likes.map((username) => ({
        topicId: topic.id,
        userId: userId(username),
        type: VoteType.LIKE,
      })),
      ...seed.dislikes.map((username) => ({
        topicId: topic.id,
        userId: userId(username),
        type: VoteType.DISLIKE,
      })),
    ]);

    if (commentIds.length > 0) {
      await manager.insert(CommentVote, {
        commentId: commentIds[0],
        userId: userId(seed.author),
        type: VoteType.LIKE,
      });
    }
  }

  const favoriteTopic = await manager.findOneByOrFail(Topic, {
    title: TOPICS[2].title,
  });
  await manager.insert(Favorite, {
    userId: userId('rafa_souza'),
    topicId: favoriteTopic.id,
  });

  return { users: users.size, topics: TOPICS.length };
}
