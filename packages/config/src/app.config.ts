import dotenv from 'dotenv';
import { get } from 'env-var';

dotenv.config();

export enum AppMode {
  Default = 'default',
  Api = 'api',
}

export enum NodeEnv {
  Local = 'local',
  Test = 'test',
  Production = 'production',
}

export interface IAppConfig {
  NODE_ENV: NodeEnv;
  IS_PRODUCTION: boolean;
  APP_MODE: AppMode;
  APP_HOST: string;
  APP_PORT: number;
  APP_LOG: boolean;
}

export const getAppConfig = (): IAppConfig => {
  const NODE_ENV = get('NODE_ENV').default(NodeEnv.Local).asEnum(Object.values(NodeEnv));

  return {
    NODE_ENV,
    IS_PRODUCTION: NODE_ENV === NodeEnv.Production,
    APP_MODE: get('APP_MODE').default(AppMode.Default).asEnum(Object.values(AppMode)),
    APP_HOST: get('APP_HOST').default('0.0.0.0').asString(),
    APP_PORT: get('APP_PORT').default(3000).asPortNumber(),
    APP_LOG: get('APP_LOG').default('true').asBool(),
  };
};
