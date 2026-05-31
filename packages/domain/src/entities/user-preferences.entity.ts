import { DomainEntity } from '@notification-preferences/common';
import { Channel, NotificationType } from '@notification-preferences/interfaces';

import { QuietHoursValueObject } from '../value-objects/quiet-hours.value-object';

export interface IChannelPreferenceEntry {
  notificationType: NotificationType;
  channel: Channel;
  enabled: boolean;
  isOverride: boolean;
}

export interface IUserPreferencesProps {
  userId: string;
  preferences: IChannelPreferenceEntry[];
  quietHours: QuietHoursValueObject | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class UserPreferencesEntity extends DomainEntity<IUserPreferencesProps, string> {
  protected _id: string;

  static create(props: IUserPreferencesProps): UserPreferencesEntity {
    return new UserPreferencesEntity({
      id: props.userId,
      props: {
        ...props,
        createdAt: props.createdAt ?? new Date(),
        updatedAt: props.updatedAt ?? new Date(),
      },
    });
  }

  get userId(): string {
    return this.props.userId;
  }

  get preferences(): IChannelPreferenceEntry[] {
    return this.props.preferences;
  }

  get quietHours(): QuietHoursValueObject | null {
    return this.props.quietHours;
  }

  setPreference(
    notificationType: NotificationType,
    channel: Channel,
    enabled: boolean,
  ): void {
    const key = UserPreferencesEntity.preferenceKey(notificationType, channel);
    const index = this.props.preferences.findIndex(
      (p) => UserPreferencesEntity.preferenceKey(p.notificationType, p.channel) === key,
    );

    if (index >= 0) {
      this.props.preferences[index] = {
        notificationType,
        channel,
        enabled,
        isOverride: true,
      };
    } else {
      this.props.preferences.push({
        notificationType,
        channel,
        enabled,
        isOverride: true,
      });
    }

    this.props.updatedAt = new Date();
  }

  setQuietHours(quietHours: QuietHoursValueObject | null): void {
    this.props.quietHours = quietHours;
    this.props.updatedAt = new Date();
  }

  findPreference(
    notificationType: NotificationType,
    channel: Channel,
  ): IChannelPreferenceEntry | undefined {
    const key = UserPreferencesEntity.preferenceKey(notificationType, channel);
    return this.props.preferences.find(
      (p) => UserPreferencesEntity.preferenceKey(p.notificationType, p.channel) === key,
    );
  }

  static preferenceKey(notificationType: NotificationType, channel: Channel): string {
    return `${notificationType}:${channel}`;
  }
}
