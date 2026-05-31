import { Injectable } from '@nestjs/common';
import {
  IChannelPreferenceEntry,
  QuietHoursValueObject,
  UserPreferencesEntity,
} from '@notification-preferences/domain';
import {
  DefaultPreferenceOrm,
  UserChannelPreferenceOrm,
  UserQuietHoursOrm,
} from '@notification-preferences/database';
import { IUserPreferences } from '@notification-preferences/interfaces';

@Injectable()
export class UserPreferencesMapper {
  fromDefaults(userId: string, defaults: DefaultPreferenceOrm[]): UserPreferencesEntity {
    const preferences: IChannelPreferenceEntry[] = defaults.map((row) => ({
      notificationType: row.notificationType,
      channel: row.channel,
      enabled: row.enabled,
      isOverride: false,
    }));

    return UserPreferencesEntity.create({
      userId,
      preferences,
      quietHours: null,
    });
  }

  fromRows(
    userId: string,
    overrides: UserChannelPreferenceOrm[],
    quietHours: UserQuietHoursOrm | null,
    defaults: DefaultPreferenceOrm[],
  ): UserPreferencesEntity {
    const entity = this.fromDefaults(userId, defaults);

    for (const override of overrides) {
      entity.setPreference(override.notificationType, override.channel, override.enabled);
    }

    if (quietHours) {
      entity.setQuietHours(
        QuietHoursValueObject.create({
          timezone: quietHours.timezone,
          startTime: quietHours.startTime,
          endTime: quietHours.endTime,
        }),
      );
    }

    return entity;
  }

  toResponse(entity: UserPreferencesEntity): IUserPreferences {
    return {
      userId: entity.userId,
      preferences: entity.preferences.map((p) => ({
        notificationType: p.notificationType,
        channel: p.channel,
        enabled: p.enabled,
      })),
      quietHours: entity.quietHours
        ? {
            timezone: entity.quietHours.timezone,
            startTime: entity.quietHours.startTime,
            endTime: entity.quietHours.endTime,
          }
        : null,
    };
  }
}
