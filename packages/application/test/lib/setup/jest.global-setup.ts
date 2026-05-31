import { Logger } from '@nestjs/common';
import * as dotenv from 'dotenv';
import { DataSource, DataSourceOptions } from 'typeorm';

import { DB_SCHEMA, TEMPLATE_DB_NAME } from '../constants';
import { testContainers } from './test-containers';

export default async () => {
  dotenv.config({ path: './.env.test' });
  const { postgres } = await testContainers;

  const baseConnectionOptions: DataSourceOptions = {
    type: 'postgres',
    host: postgres.getHost(),
    port: postgres.getPort(),
    username: postgres.getUsername(),
    password: postgres.getPassword(),
  };

  const masterDataSource = new DataSource({
    ...baseConnectionOptions,
    database: postgres.getDatabase(),
  });
  await masterDataSource.initialize();

  try {
    await masterDataSource.query(`CREATE DATABASE ${TEMPLATE_DB_NAME}`);
  } catch (error: unknown) {
    if ((error as { code?: string }).code !== '42P04') {
      throw error;
    }
  }
  await masterDataSource.destroy();

  process.env.POSTGRES_HOST = baseConnectionOptions.host;
  process.env.POSTGRES_PORT = String(baseConnectionOptions.port);
  process.env.POSTGRES_USER = baseConnectionOptions.username;
  process.env.POSTGRES_PASSWORD = String(baseConnectionOptions.password);
  process.env.POSTGRES_DB_NAME = TEMPLATE_DB_NAME;
  process.env.POSTGRES_DB_SCHEMA = DB_SCHEMA;
  process.env.POSTGRES_LOG = 'false';
  process.env.POSTGRES_SSL = 'false';
  process.env.POSTGRES_MIGRATION_RUN_ON_START = 'false';
  process.env.POSTGRES_DB_SYNCHRONIZE = 'false';

  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { migrations } = require('@notification-preferences/database');

  const templateDbDataSource = new DataSource({
    ...baseConnectionOptions,
    database: TEMPLATE_DB_NAME,
    migrations: Object.values(migrations),
  });

  await templateDbDataSource.initialize();
  await templateDbDataSource.runMigrations();
  await templateDbDataSource.destroy();

  Logger.log('Global setup finished.');
};
