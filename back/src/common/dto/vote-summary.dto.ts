import { IsEnum } from 'class-validator';
import { VoteType } from '../enums/vote-type.enum';

export class VoteDto {
  @IsEnum(VoteType, { message: 'O tipo deve ser like ou dislike' })
  type: VoteType;
}

export class VoteSummaryDto {
  likes: number;
  dislikes: number;
  myVote: VoteType | null;
}
