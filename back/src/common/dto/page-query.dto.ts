import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PageQueryDto {
  @Min(1, { message: 'A página deve ser no mínimo 1' })
  @IsInt({ message: 'A página deve ser um número inteiro' })
  @Type(() => Number)
  @IsOptional()
  page: number = 1;

  @Max(50, { message: 'Máximo de 50 itens por página' })
  @Min(1, { message: 'Mínimo de 1 item por página' })
  @IsInt({ message: 'O tamanho da página deve ser um número inteiro' })
  @Type(() => Number)
  @IsOptional()
  pageSize: number = 10;

  get offset(): number {
    return (this.page - 1) * this.pageSize;
  }
}
