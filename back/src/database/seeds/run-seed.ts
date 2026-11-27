import dataSource from '../data-source';
import { seedAnnouncements } from './announcements.seed';
import { seedCategories } from './categories.seed';

async function runSeed(): Promise<void> {
  await dataSource.initialize();

  try {
    await dataSource.transaction(async (manager) => {
      const categories = await seedCategories(manager);
      const announcements = await seedAnnouncements(manager);

      console.log(`Categorias inseridas: ${categories}`);
      console.log(`Regras/anúncios inseridos: ${announcements}`);
    });
    console.log('Seed concluído.');
  } finally {
    await dataSource.destroy();
  }
}

runSeed().catch((error: unknown) => {
  console.error('Falha ao executar o seed:', error);
  process.exit(1);
});
