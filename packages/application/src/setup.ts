import { appDataSource } from '@notification-preferences/database';

const command = process.argv[2] ?? 'all';

const runMigration = async (): Promise<void> => {
  const dataSource = await appDataSource.initialize();
  await dataSource.runMigrations();
  await dataSource.destroy();
  console.log('Migrations completed');
};

const main = async (): Promise<void> => {
  if (command === 'migration' || command === 'all') {
    await runMigration();
  }
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
