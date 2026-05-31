import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CoreException } from '@notification-preferences/domain';

import { GetUserPreferencesCase, UpdateUserPreferencesCase } from '../../cases/preferences';
import { BusAdapter } from '../../di/adapter/bus.adapter';
import { UpdateUserPreferencesBodyDto } from './dtos/update-user-preferences.dto';

@Controller('users/:userId/preferences')
export class PreferencesHttpController {
  constructor(private readonly bus: BusAdapter) {}

  @Get()
  async getPreferences(@Param('userId') userId: string) {
    const response = await this.bus.query(new GetUserPreferencesCase.Query({ userId }));

    if (response.isErr()) {
      throw response.unwrapErr();
    }

    return response.unwrap();
  }

  @Post()
  async updatePreferences(
    @Param('userId') userId: string,
    @Body() body: UpdateUserPreferencesBodyDto,
  ) {
    const response = await this.bus.command(
      new UpdateUserPreferencesCase.Command({
        userId,
        commandId: body.commandId,
        preferences: body.preferences,
        quietHours: body.quietHours,
      }),
    );

    if (response.isErr()) {
      const error = response.unwrapErr();
      if (error instanceof CoreException) {
        throw error;
      }
      throw error;
    }

    return response.unwrap();
  }
}
