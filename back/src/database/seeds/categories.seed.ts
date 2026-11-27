import type { EntityManager } from 'typeorm';
import { Category } from '../../categories/entities/category.entity';

const CATEGORIES: Pick<Category, 'name' | 'description'>[] = [
  {
    name: 'Exército',
    description:
      'Exército Brasileiro: unidades, rotina, carreira e serviço militar.',
  },
  {
    name: 'Marinha',
    description:
      'Marinha do Brasil: navios, fuzileiros navais, carreira e vida embarcada.',
  },
  {
    name: 'Aeronáutica',
    description:
      'Força Aérea Brasileira: aeronaves, bases, carreira e aviação militar.',
  },
  {
    name: 'Histórias de Caserna',
    description: 'Relatos e causos vividos no quartel, do alistamento à baixa.',
  },
  {
    name: 'Operações e Missões',
    description:
      'Exercícios, operações e missões de paz, nacionais e internacionais.',
  },
  {
    name: 'Encontros de Turma',
    description: 'Reencontre colegas de turma e organize confraternizações.',
  },
  {
    name: 'História militar',
    description:
      'Conflitos, batalhas e personagens da história militar do Brasil e do mundo.',
  },
  {
    name: 'Equipamentos',
    description:
      'Armamentos, viaturas, fardamentos e demais equipamentos militares.',
  },
  {
    name: 'Estratégia',
    description: 'Doutrina, tática, logística e estratégia militar.',
  },
  {
    name: 'Off-topic',
    description: 'Assuntos gerais que não se encaixam nas outras categorias.',
  },
];

export async function seedCategories(manager: EntityManager): Promise<number> {
  const result = await manager
    .createQueryBuilder()
    .insert()
    .into(Category)
    .values(CATEGORIES)
    .orIgnore()
    .returning(['id'])
    .execute();

  return (result.raw as unknown[]).length;
}
