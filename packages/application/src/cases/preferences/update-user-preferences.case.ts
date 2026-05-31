import { Injectable, Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BaseCommand } from '@notification-preferences/common';
import { ConflictException, QuietHoursValueObject } from '@notification-preferences/domain';
import { IUpdateUserPreferences, IUserPreferences } from '@notification-preferences/interfaces';
import { Err, Ok, Result } from 'oxide.ts';

import { hashPayload } from '../../common/utils/hash-payload.util';
import { UserPreferencesMapper } from '../../mappers/user-preferences.mapper';
import { PreferenceCommandRepository } from '../../repositories/preference-command.repository';
import { UserPreferencesRepository } from '../../repositories/user-preferences.repository';

export namespace UpdateUserPreferencesCase {
  export type Output = Result<IUserPreferences, Error>;

  export class Command extends BaseCommand implements IUpdateUserPreferences {
    readonly userId: string;
    readonly commandId: string;
    readonly preferences?: IUpdateUserPreferences['preferences'];
    readonly quietHours?: IUpdateUserPreferences['quietHours'];

    constructor(props: IUpdateUserPreferences) {
      super();
      Object.assign(this, props);
    }
  }

  @CommandHandler(Command)
  @Injectable()
  export class Handler implements ICommandHandler<Command, Output> {
    private readonly logger = new Logger(Handler.name);

    constructor(
      private readonly repository: UserPreferencesRepository,
      private readonly commandRepository: PreferenceCommandRepository,
      private readonly mapper: UserPreferencesMapper,
    ) {}

    async execute(command: Command): Promise<Output> {
      try {
        const payload = {
          preferences: command.preferences ?? null,
          quietHours: command.quietHours ?? null,
        };
        const payloadHash = hashPayload(payload);
        const registration = await this.commandRepository.register(
          command.commandId,
          command.userId,
          payloadHash,
        );

        if (registration === 'duplicate') {
          const existingHash = await this.commandRepository.getPayloadHash(command.commandId);
          if (existingHash !== payloadHash) {
            return Err(new ConflictException('Command id was already used with a different payload'));
          }

          const current = await this.getOrCreateEntity(command.userId);
          return Ok(this.mapper.toResponse(current));
        }

        let entity = await this.repository.getByUserId(command.userId);
        if (!entity) {
          entity = await this.repository.buildFromDefaults(command.userId);
        }

        if (command.preferences) {
          for (const preference of command.preferences) {
            entity.setPreference(
              preference.notificationType,
              preference.channel,
              preference.enabled,
            );
          }
        }

        if (command.quietHours !== undefined) {
          entity.setQuietHours(
            command.quietHours
              ? QuietHoursValueObject.create(command.quietHours)
              : null,
          );
        }

        const saved = await this.repository.save(entity);

        this.logger.log({
          event: 'preferences_updated',
          userId: command.userId,
          commandId: command.commandId,
          changedPreferences: command.preferences?.length ?? 0,
          quietHoursUpdated: command.quietHours !== undefined,
        });

        return Ok(this.mapper.toResponse(saved));
      } catch (error) {
        return Err(error as Error);
      }
    }

    private async getOrCreateEntity(userId: string) {
      return (await this.repository.getByUserId(userId)) ?? this.repository.buildFromDefaults(userId);
    }
  }
}
