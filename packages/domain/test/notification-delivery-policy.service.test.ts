import {
  Channel,
  DenyReason,
  EvaluateDecision,
  NotificationType,
  PolicyEffect,
  Region,
} from '@notification-preferences/interfaces';

import { NotificationDeliveryPolicyService } from '../src/services/notification-delivery-policy.service';
import { QuietHoursValueObject } from '../src/value-objects/quiet-hours.value-object';

describe('NotificationDeliveryPolicyService', () => {
  const service = new NotificationDeliveryPolicyService();

  const defaults = [
    {
      notificationType: NotificationType.TransactionalEmail,
      channel: Channel.Email,
      enabled: true,
    },
    {
      notificationType: NotificationType.MarketingEmail,
      channel: Channel.Email,
      enabled: false,
    },
    {
      notificationType: NotificationType.MarketingPush,
      channel: Channel.Push,
      enabled: true,
    },
    {
      notificationType: NotificationType.TransactionalPush,
      channel: Channel.Push,
      enabled: true,
    },
    {
      notificationType: NotificationType.MarketingSms,
      channel: Channel.Sms,
      enabled: true,
    },
  ];

  it('denies by global policy', () => {
    const result = service.evaluate({
      notificationType: NotificationType.MarketingSms,
      channel: Channel.Sms,
      region: Region.EU,
      datetime: new Date('2026-05-21T12:00:00.000Z'),
      preferences: [],
      quietHours: null,
      defaults,
      globalPolicies: [
        {
          notificationType: NotificationType.MarketingSms,
          channel: Channel.Sms,
          region: Region.EU,
          effect: PolicyEffect.Deny,
        },
      ],
    });

    expect(result).toEqual({
      decision: EvaluateDecision.Deny,
      reason: DenyReason.BlockedByGlobalPolicy,
    });
  });

  it('denies disabled user preference', () => {
    const result = service.evaluate({
      notificationType: NotificationType.TransactionalEmail,
      channel: Channel.Email,
      region: Region.US,
      datetime: new Date('2026-05-21T12:00:00.000Z'),
      preferences: [
        {
          notificationType: NotificationType.TransactionalEmail,
          channel: Channel.Email,
          enabled: false,
          isOverride: true,
        },
      ],
      quietHours: null,
      defaults,
      globalPolicies: [],
    });

    expect(result.reason).toBe(DenyReason.UserPreferenceDisabled);
  });

  it('blocks marketing notifications during quiet hours', () => {
    const quietHours = QuietHoursValueObject.create({
      timezone: 'Europe/Berlin',
      startTime: '22:00',
      endTime: '08:00',
    });

    const result = service.evaluate({
      notificationType: NotificationType.MarketingPush,
      channel: Channel.Push,
      region: Region.EU,
      datetime: new Date('2026-05-21T21:00:00.000Z'),
      preferences: [],
      quietHours,
      defaults,
      globalPolicies: [],
    });

    expect(result.reason).toBe(DenyReason.QuietHoursActive);
  });

  it('allows transactional notifications during quiet hours', () => {
    const quietHours = QuietHoursValueObject.create({
      timezone: 'Europe/Berlin',
      startTime: '22:00',
      endTime: '08:00',
    });

    const result = service.evaluate({
      notificationType: NotificationType.TransactionalPush,
      channel: Channel.Push,
      region: Region.EU,
      datetime: new Date('2026-05-21T21:00:00.000Z'),
      preferences: [],
      quietHours,
      defaults,
      globalPolicies: [],
    });

    expect(result.decision).toBe(EvaluateDecision.Allow);
  });

  it('denies when default is disabled', () => {
    const result = service.evaluate({
      notificationType: NotificationType.MarketingEmail,
      channel: Channel.Email,
      region: Region.US,
      datetime: new Date('2026-05-21T12:00:00.000Z'),
      preferences: [],
      quietHours: null,
      defaults,
      globalPolicies: [],
    });

    expect(result.reason).toBe(DenyReason.DefaultDisabled);
  });
});
