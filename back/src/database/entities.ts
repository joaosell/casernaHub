import { Announcement } from '../announcements/entities/announcement.entity';
import { Category } from '../categories/entities/category.entity';
import { CommentVote } from '../comments/entities/comment-vote.entity';
import { Comment } from '../comments/entities/comment.entity';
import { Favorite } from '../favorites/entities/favorite.entity';
import { TopicCategory } from '../topics/entities/topic-category.entity';
import { TopicVote } from '../topics/entities/topic-vote.entity';
import { Topic } from '../topics/entities/topic.entity';
import { Upload } from '../uploads/entities/upload.entity';
import { User } from '../users/entities/user.entity';

export const entities = [
  User,
  Category,
  Topic,
  TopicCategory,
  Comment,
  TopicVote,
  CommentVote,
  Favorite,
  Announcement,
  Upload,
];
