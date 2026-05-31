import { Global, Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getAppDataSourceOptions } from '@notification-preferences/database';
import { DataSource } from 'typeorm';

import { BusAdapter } from '../adapter/bus.adapter';
import { commandHandlers, queryHandlers } from './providers/handlers.provider';
import { domainServices, mappers, repositories } from './providers/repository.provider';

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => getAppDataSourceOptions(),
      dataSourceFactory: async (options) => new DataSource(options!).initialize(),
    }),
    CqrsModule,
  ],
  providers: [
    ...repositories,
    ...mappers,
    ...domainServices,
    ...commandHandlers,
    ...queryHandlers,
    BusAdapter,
  ],
  exports: [...repositories, ...mappers, ...domainServices, BusAdapter, CqrsModule],
})
export class DatabaseModule {}
