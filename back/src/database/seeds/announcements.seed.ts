import type { EntityManager } from 'typeorm';
import { Announcement } from '../../announcements/entities/announcement.entity';
import { AnnouncementType } from '../../announcements/enums/announcement-type.enum';

type SeedAnnouncement = Pick<Announcement, 'type' | 'title' | 'content'>;

const ANNOUNCEMENTS: SeedAnnouncement[] = [
  {
    type: AnnouncementType.RULE,
    title: 'Respeito acima de tudo',
    content:
      'Trate todos com respeito. Ofensas, discriminação, assédio e ataques pessoais não são tolerados.',
  },
  {
    type: AnnouncementType.RULE,
    title: 'Segurança operacional',
    content:
      'Não publique informações sigilosas, dados operacionais nem dados pessoais de militares ou civis.',
  },
  {
    type: AnnouncementType.RULE,
    title: 'Sem política partidária',
    content:
      'O foco do fórum são histórias, experiências e assuntos militares. Evite debates político-partidários.',
  },
  {
    type: AnnouncementType.RULE,
    title: 'Publique no lugar certo',
    content:
      'Escolha as categorias adequadas e use títulos claros, que resumam o assunto.',
  },
  {
    type: AnnouncementType.RULE,
    title: 'Sem spam',
    content:
      'Propagandas, correntes e conteúdo comercial não autorizado serão removidos.',
  },
  {
    type: AnnouncementType.ANNOUNCEMENT,
    title: 'Bem-vindo ao CasernaHub!',
    content:
      'Este é o espaço da comunidade cívico-militar para compartilhar histórias, experiências e discussões. Leia as regras antes de publicar.',
  },
];

export async function seedAnnouncements(
  manager: EntityManager,
): Promise<number> {
  const existing = await manager.count(Announcement);
  if (existing > 0) {
    return 0;
  }

  await manager.insert(Announcement, ANNOUNCEMENTS);
  return ANNOUNCEMENTS.length;
}
