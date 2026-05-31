import { Module } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';

import { ApiModule } from './api.module';

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        transport:
          process.env.NODE_ENV !== 'production'
            ? { target: 'pino-pretty', options: { singleLine: true } }
            : undefined,
      },
    }),
    ApiModule,
  ],
})
export class RootModule {}
