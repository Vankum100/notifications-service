import { PostgreSqlContainer } from '@testcontainers/postgresql';

export const postgresContainer = new PostgreSqlContainer('postgres:16-alpine');

export const testContainers = (async () => {
  const postgres = await postgresContainer.start();
  return { postgres };
})();
