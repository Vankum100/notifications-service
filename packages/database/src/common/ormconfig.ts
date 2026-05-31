import { getPostgresConfig } from '@notification-preferences/config';
import { DataSource, DataSourceOptions } from 'typeorm';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';

import {
  DefaultPreferenceOrm,
  GlobalPolicyOrm,
  PreferenceCommandOrm,
  UserChannelPreferenceOrm,
  UserQuietHoursOrm,
} from '../entities';
import { InitNotificationPreferences1735689600000 } from '../migrations';

export const getAppDataSourceOptions = (
  props?: Partial<PostgresConnectionOptions>,
): DataSourceOptions => {
  const postgresConfig = getPostgresConfig();
  const {
    schema = postgresConfig.DB_SCHEMA,
    migrationsRun = postgresConfig.DB_MIGRATION_RUN_ON_START,
    logging = postgresConfig.DB_LOG,
  } = props || {};

  return {
    type: 'postgres',
    host: postgresConfig.DB_HOST,
    port: postgresConfig.DB_PORT,
    username: postgresConfig.DB_USER,
    password: postgresConfig.DB_PASSWORD,
    database: postgresConfig.DB_NAME,
    schema,
    synchronize: postgresConfig.DB_SYNCHRONIZE,
    logging,
    entities: [
      DefaultPreferenceOrm,
      UserChannelPreferenceOrm,
      UserQuietHoursOrm,
      GlobalPolicyOrm,
      PreferenceCommandOrm,
    ],
    migrations: [InitNotificationPreferences1735689600000],
    logger: 'advanced-console',
    ssl: postgresConfig.DB_SSL ? { rejectUnauthorized: false } : false,
    migrationsTableName: '_migrations',
    migrationsRun,
  };
};

export const appDataSource = new DataSource(getAppDataSourceOptions());
