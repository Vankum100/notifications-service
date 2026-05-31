import { Body, Controller, Post } from '@nestjs/common';

import { EvaluateNotificationCase } from '../../cases/preferences';
import { BusAdapter } from '../../di/adapter/bus.adapter';
import { EvaluateNotificationBodyDto } from './dtos/evaluate-notification.dto';

@Controller('evaluate')
export class EvaluateHttpController {
  constructor(private readonly bus: BusAdapter) {}

  @Post()
  async evaluate(@Body() body: EvaluateNotificationBodyDto) {
    const response = await this.bus.query(new EvaluateNotificationCase.Query(body));

    if (response.isErr()) {
      throw response.unwrapErr();
    }

    return response.unwrap();
  }
}
