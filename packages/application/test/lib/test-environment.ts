import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

import {
  GlobalExceptionFilter,
  validationPipe,
} from '../../src/common/filters/global-exception.filter';
import { RootModule } from '../../src/di/root.module';
import { TEMPLATE_DB_NAME } from './constants';

export class TestEnvironment {
  readonly app: INestApplication;
  readonly moduleFixture: TestingModule;

  private constructor(app: INestApplication, moduleFixture: TestingModule) {
    this.app = app;
    this.moduleFixture = moduleFixture;
  }

  static async new(): Promise<TestEnvironment> {
    const dbName = `test_${uuidv4().replace(/-/g, '')}`;

    const adminDataSource = new DataSource({
      type: 'postgres',
      host: process.env.POSTGRES_HOST,
      port: Number(process.env.POSTGRES_PORT),
      username: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: 'postgres',
    });
    await adminDataSource.initialize();
    await adminDataSource.query(`CREATE DATABASE ${dbName} TEMPLATE ${TEMPLATE_DB_NAME}`);
    await adminDataSource.destroy();

    process.env.POSTGRES_DB_NAME = dbName;

    const moduleFixture = await Test.createTestingModule({
      imports: [RootModule],
    }).compile();

    const app = moduleFixture.createNestApplication();
    app.useGlobalPipes(validationPipe);
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();

    return new TestEnvironment(app, moduleFixture);
  }

  async teardown(): Promise<void> {
    const dataSource = this.moduleFixture.get(DataSource);
    const dbName = process.env.POSTGRES_DB_NAME;
    await this.app.close();
    await dataSource.destroy();

    const adminDataSource = new DataSource({
      type: 'postgres',
      host: process.env.POSTGRES_HOST,
      port: Number(process.env.POSTGRES_PORT),
      username: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: 'postgres',
    });
    await adminDataSource.initialize();
    await adminDataSource.query(`DROP DATABASE IF EXISTS ${dbName}`);
    await adminDataSource.destroy();
  }
}
