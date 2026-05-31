import { Injectable } from '@nestjs/common';
import {
  IDefaultPreference,
  IGlobalPolicy,
  UserPreferencesEntity,
} from '@notification-preferences/domain';
import {
  DefaultPreferenceOrm,
  GlobalPolicyOrm,
  UserChannelPreferenceOrm,
  UserQuietHoursOrm,
} from '@notification-preferences/database';
import { EntityManager } from 'typeorm';

import { UserPreferencesMapper } from '../mappers/user-preferences.mapper';

export interface IUserPreferencesRepository {
  getByUserId(userId: string): Promise<UserPreferencesEntity | null>;
  save(entity: UserPreferencesEntity): Promise<UserPreferencesEntity>;
  getDefaults(): Promise<IDefaultPreference[]>;
  getGlobalPolicies(): Promise<IGlobalPolicy[]>;
  buildFromDefaults(userId: string): Promise<UserPreferencesEntity>;
}

@Injectable()
export class UserPreferencesRepository implements IUserPreferencesRepository {
  constructor(
    private readonly entityManager: EntityManager,
    private readonly mapper: UserPreferencesMapper,
  ) {}

  async getByUserId(userId: string): Promise<UserPreferencesEntity | null> {
    const defaults = await this.entityManager.getRepository(DefaultPreferenceOrm).find();
    const overrides = await this.entityManager
      .getRepository(UserChannelPreferenceOrm)
      .find({ where: { userId } });
    const quietHours = await this.entityManager
      .getRepository(UserQuietHoursOrm)
      .findOne({ where: { userId } });

    if (overrides.length === 0 && !quietHours) {
      return null;
    }

    return this.mapper.fromRows(userId, overrides, quietHours, defaults);
  }

  async buildFromDefaults(userId: string): Promise<UserPreferencesEntity> {
    const defaults = await this.getDefaults();
    return this.mapper.fromDefaults(userId, defaults);
  }

  async save(entity: UserPreferencesEntity): Promise<UserPreferencesEntity> {
    const overrides = entity.preferences.filter((p) => p.isOverride);

    await this.entityManager.transaction(async (manager) => {
      for (const preference of overrides) {
        await manager.getRepository(UserChannelPreferenceOrm).upsert(
          {
            userId: entity.userId,
            notificationType: preference.notificationType,
            channel: preference.channel,
            enabled: preference.enabled,
          },
          ['userId', 'notificationType', 'channel'],
        );
      }

      if (entity.quietHours) {
        await manager.getRepository(UserQuietHoursOrm).upsert(
          {
            userId: entity.userId,
            timezone: entity.quietHours.timezone,
            startTime: entity.quietHours.startTime,
            endTime: entity.quietHours.endTime,
          },
          ['userId'],
        );
      } else if (entity.quietHours === null) {
        await manager.getRepository(UserQuietHoursOrm).delete({ userId: entity.userId });
      }
    });

    return (await this.getByUserId(entity.userId)) ?? (await this.buildFromDefaults(entity.userId));
  }

  async getDefaults(): Promise<IDefaultPreference[]> {
    const rows = await this.entityManager.getRepository(DefaultPreferenceOrm).find();
    return rows.map((row) => ({
      notificationType: row.notificationType,
      channel: row.channel,
      enabled: row.enabled,
    }));
  }

  async getGlobalPolicies(): Promise<IGlobalPolicy[]> {
    const rows = await this.entityManager.getRepository(GlobalPolicyOrm).find();
    return rows.map((row) => ({
      notificationType: row.notificationType,
      channel: row.channel,
      region: row.region,
      effect: row.effect,
    }));
  }
}
