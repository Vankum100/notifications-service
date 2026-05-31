import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthHttpController {
  @Get('/health')
  getHealth(): { status: 'ok' } {
    return { status: 'ok' };
  }
}
