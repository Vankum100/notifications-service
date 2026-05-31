import dotenv from 'dotenv';
import { get } from 'env-var';

dotenv.config();

export interface IPostgresConfig {
  DB_HOST: string;
  DB_PORT: number;
  DB_USER: string;
  DB_PASSWORD: string;
  DB_NAME: string;
  DB_SCHEMA: string;
  DB_SSL: boolean;
  DB_LOG: boolean;
  DB_MIGRATION_RUN_ON_START: boolean;
  DB_SYNCHRONIZE: boolean;
}

export const getPostgresConfig = (): IPostgresConfig => ({
  DB_HOST: get('POSTGRES_HOST').default('localhost').asString(),
  DB_PORT: get('POSTGRES_PORT').default(5432).asPortNumber(),
  DB_USER: get('POSTGRES_USER').default('postgres').asString(),
  DB_PASSWORD: get('POSTGRES_PASSWORD').default('postgres').asString(),
  DB_NAME: get('POSTGRES_DB_NAME').default('notification_preferences').asString(),
  DB_SCHEMA: get('POSTGRES_DB_SCHEMA').default('public').asString(),
  DB_SSL: get('POSTGRES_SSL').default('false').asBool(),
  DB_LOG: get('POSTGRES_LOG').default('false').asBool(),
  DB_MIGRATION_RUN_ON_START: get('POSTGRES_MIGRATION_RUN_ON_START').default('true').asBool(),
  DB_SYNCHRONIZE: get('POSTGRES_DB_SYNCHRONIZE').default('false').asBool(),
});
