import { Injectable } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { IGetUserPreferences, IUserPreferences } from '@notification-preferences/interfaces';
import { Err, Ok, Result } from 'oxide.ts';

import { UserPreferencesMapper } from '../../mappers/user-preferences.mapper';
import { UserPreferencesRepository } from '../../repositories/user-preferences.repository';

export namespace GetUserPreferencesCase {
  export type Output = Result<IUserPreferences, Error>;

  export class Query implements IGetUserPreferences {
    readonly userId: string;

    constructor(props: IGetUserPreferences) {
      Object.assign(this, props);
    }
  }

  @QueryHandler(Query)
  @Injectable()
  export class Handler implements IQueryHandler<Query, Output> {
    constructor(
      private readonly repository: UserPreferencesRepository,
      private readonly mapper: UserPreferencesMapper,
    ) {}

    async execute(query: Query): Promise<Output> {
      try {
        let entity = await this.repository.getByUserId(query.userId);

        if (!entity) {
          entity = await this.repository.buildFromDefaults(query.userId);
        }

        return Ok(this.mapper.toResponse(entity));
      } catch (error) {
        return Err(error as Error);
      }
    }
  }
}
