import dataSource from '../data-source';
import { seedAnnouncements } from './announcements.seed';
import { seedCategories } from './categories.seed';
import { DEMO_PASSWORD, seedDemo } from './demo.seed';

async function runSeed(withDemo: boolean): Promise<void> {
  await dataSource.initialize();

  try {
    await dataSource.transaction(async (manager) => {
      const categories = await seedCategories(manager);
      const announcements = await seedAnnouncements(manager);

      console.log(`Categorias inseridas: ${categories}`);
      console.log(`Regras/anúncios inseridos: ${announcements}`);

      if (withDemo) {
        const demo = await seedDemo(manager);
        console.log(`Contas de demonstração: ${demo.users}`);
        console.log(`Tópicos de demonstração inseridos: ${demo.topics}`);
        console.log(
          `Login: admin@casernahub.com / ${DEMO_PASSWORD} (mesma senha para todas as contas de demo)`,
        );
      }
    });
    console.log('Seed concluído.');
  } finally {
    await dataSource.destroy();
  }
}

runSeed(process.argv.includes('--demo')).catch((error: unknown) => {
  console.error('Falha ao executar o seed:', error);
  process.exit(1);
});
