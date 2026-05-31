import {
  Channel,
  DenyReason,
  EvaluateDecision,
  NotificationType,
  PolicyEffect,
  Region,
} from '@notification-preferences/interfaces';

import { IChannelPreferenceEntry } from '../entities/user-preferences.entity';
import { QuietHoursValueObject } from '../value-objects/quiet-hours.value-object';

export interface IDefaultPreference {
  notificationType: NotificationType;
  channel: Channel;
  enabled: boolean;
}

export interface IGlobalPolicy {
  notificationType: NotificationType;
  channel: Channel;
  region: Region;
  effect: PolicyEffect;
}

export interface IEvaluateInput {
  notificationType: NotificationType;
  channel: Channel;
  region: Region;
  datetime: Date;
  preferences: IChannelPreferenceEntry[];
  quietHours: QuietHoursValueObject | null;
  defaults: IDefaultPreference[];
  globalPolicies: IGlobalPolicy[];
}

export interface IEvaluateOutput {
  decision: EvaluateDecision;
  reason?: DenyReason;
}

export class NotificationDeliveryPolicyService {
  evaluate(input: IEvaluateInput): IEvaluateOutput {
    const globalDeny = input.globalPolicies.find(
      (policy) =>
        policy.effect === PolicyEffect.Deny &&
        policy.notificationType === input.notificationType &&
        policy.channel === input.channel &&
        (policy.region === input.region || policy.region === Region.GLOBAL),
    );

    if (globalDeny) {
      return {
        decision: EvaluateDecision.Deny,
        reason: DenyReason.BlockedByGlobalPolicy,
      };
    }

    const userPreference = input.preferences.find(
      (p) =>
        p.notificationType === input.notificationType && p.channel === input.channel && p.isOverride,
    );

    if (userPreference && !userPreference.enabled) {
      return {
        decision: EvaluateDecision.Deny,
        reason: DenyReason.UserPreferenceDisabled,
      };
    }

    if (
      input.quietHours &&
      NotificationDeliveryPolicyService.isMarketingType(input.notificationType) &&
      input.quietHours.isActiveAt(input.datetime)
    ) {
      return {
        decision: EvaluateDecision.Deny,
        reason: DenyReason.QuietHoursActive,
      };
    }

    if (userPreference?.enabled) {
      return { decision: EvaluateDecision.Allow };
    }

    const defaultPreference = input.defaults.find(
      (d) => d.notificationType === input.notificationType && d.channel === input.channel,
    );

    if (defaultPreference && !defaultPreference.enabled) {
      return {
        decision: EvaluateDecision.Deny,
        reason: DenyReason.DefaultDisabled,
      };
    }

    return { decision: EvaluateDecision.Allow };
  }

  private static isMarketingType(notificationType: NotificationType): boolean {
    return notificationType.startsWith('marketing_');
  }
}
