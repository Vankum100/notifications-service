import { Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module';
import { EvaluateHttpController } from '../../controllers/http/evaluate.http-controller';
import { HealthHttpController } from '../../controllers/http/health.http-controller';
import { PreferencesHttpController } from '../../controllers/http/preferences.http-controller';

@Module({
  imports: [DatabaseModule],
  controllers: [PreferencesHttpController, EvaluateHttpController, HealthHttpController],
})
export class ApiModule {}
