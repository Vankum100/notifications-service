import { Channel, DenyReason, EvaluateDecision, NotificationType, Region } from '../enums';

export interface IChannelPreference {
  notificationType: NotificationType;
  channel: Channel;
  enabled: boolean;
}

export interface IQuietHours {
  timezone: string;
  startTime: string;
  endTime: string;
}

export interface IUserPreferences {
  userId: string;
  preferences: IChannelPreference[];
  quietHours: IQuietHours | null;
}

export interface IUpdateUserPreferences {
  userId: string;
  commandId: string;
  preferences?: IChannelPreference[];
  quietHours?: IQuietHours | null;
}

export interface IEvaluateNotification {
  userId: string;
  notificationType: NotificationType;
  channel: Channel;
  region: Region;
  datetime: string;
}

export interface IEvaluateNotificationResult {
  decision: EvaluateDecision;
  reason?: DenyReason;
}

export interface IGetUserPreferences {
  userId: string;
}
