import { getAppConfig } from '@notification-preferences/config';
import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import sourceMapSupport from 'source-map-support';

import {
  GlobalExceptionFilter,
  validationPipe,
} from './common/filters/global-exception.filter';
import { RootModule } from './di/root.module';

sourceMapSupport.install();

const bootstrap = async (): Promise<void> => {
  const appConfig = getAppConfig();
  const app = await NestFactory.create(RootModule, { bufferLogs: true });

  app.useLogger(app.get(Logger));
  app.useGlobalPipes(validationPipe);
  app.useGlobalFilters(new GlobalExceptionFilter());

  await app.listen(appConfig.APP_PORT, appConfig.APP_HOST);

  const logger = app.get(Logger);
  logger.log(`Notification preferences service started at http://${appConfig.APP_HOST}:${appConfig.APP_PORT}`);
};

bootstrap();
