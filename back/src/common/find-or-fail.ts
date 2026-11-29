import { NotFoundException } from '@nestjs/common';
import type {
  FindOneOptions,
  FindOptionsWhere,
  ObjectLiteral,
  Repository,
} from 'typeorm';

type Where<T> = FindOptionsWhere<T> | FindOptionsWhere<T>[];

/**
 * Busca uma entidade ou lança 404 com a mensagem informada.
 *
 * @example
 * const topic = await findOrFail(this.topicsRepository, { id }, 'Tópico não encontrado', {
 *   relations: { author: true },
 * });
 */
export async function findOrFail<T extends ObjectLiteral>(
  repository: Repository<T>,
  where: Where<T>,
  notFoundMessage: string,
  options: Omit<FindOneOptions<T>, 'where'> = {},
): Promise<T> {
  const entity = await repository.findOne({ ...options, where });
  if (!entity) {
    throw new NotFoundException(notFoundMessage);
  }
  return entity;
}

/** Confere se a entidade existe (sem carregá-la) ou lança 404. */
export async function assertExists<T extends ObjectLiteral>(
  repository: Repository<T>,
  where: Where<T>,
  notFoundMessage: string,
): Promise<void> {
  if (!(await repository.existsBy(where))) {
    throw new NotFoundException(notFoundMessage);
  }
}
