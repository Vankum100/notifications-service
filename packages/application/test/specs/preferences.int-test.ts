import { Channel, DenyReason, NotificationType, Region } from '@notification-preferences/interfaces';
import { v4 as uuidv4 } from 'uuid';
import request from 'supertest';

import { TestEnvironment } from '../lib/test-environment';

describe('Notification Preferences (integration)', () => {
  let testEnvironment: TestEnvironment;

  beforeAll(async () => {
    testEnvironment = await TestEnvironment.new();
  });

  afterAll(async () => {
    await testEnvironment.teardown();
  });

  it('returns default preferences for a new user', async () => {
    const userId = 'user-new-defaults';

    const response = await request(testEnvironment.app.getHttpServer())
      .get(`/users/${userId}/preferences`)
      .expect(200);

    const transactionalEmail = response.body.preferences.find(
      (p: { notificationType: string; channel: string }) =>
        p.notificationType === NotificationType.TransactionalEmail &&
        p.channel === Channel.Email,
    );
    const marketingEmail = response.body.preferences.find(
      (p: { notificationType: string; channel: string }) =>
        p.notificationType === NotificationType.MarketingEmail &&
        p.channel === Channel.Email,
    );

    expect(transactionalEmail.enabled).toBe(true);
    expect(marketingEmail.enabled).toBe(false);
    expect(response.body.quietHours).toBeNull();
  });

  it('persists user preference updates', async () => {
    const userId = 'user-update';
    const commandId = uuidv4();

    await request(testEnvironment.app.getHttpServer())
      .post(`/users/${userId}/preferences`)
      .send({
        commandId,
        preferences: [
          {
            notificationType: NotificationType.MarketingEmail,
            channel: Channel.Email,
            enabled: false,
          },
        ],
      })
      .expect(200);

    const response = await request(testEnvironment.app.getHttpServer())
      .get(`/users/${userId}/preferences`)
      .expect(200);

    const marketingEmail = response.body.preferences.find(
      (p: { notificationType: string; channel: string }) =>
        p.notificationType === NotificationType.MarketingEmail &&
        p.channel === Channel.Email,
    );
    const transactionalEmail = response.body.preferences.find(
      (p: { notificationType: string; channel: string }) =>
        p.notificationType === NotificationType.TransactionalEmail &&
        p.channel === Channel.Email,
    );

    expect(marketingEmail.enabled).toBe(false);
    expect(transactionalEmail.enabled).toBe(true);
  });

  it('blocks marketing push during quiet hours but allows transactional', async () => {
    const userId = 'user-quiet-hours';
    const commandId = uuidv4();

    await request(testEnvironment.app.getHttpServer())
      .post(`/users/${userId}/preferences`)
      .send({
        commandId,
        quietHours: {
          timezone: 'Europe/Berlin',
          startTime: '22:00',
          endTime: '08:00',
        },
      })
      .expect(200);

    const marketingResult = await request(testEnvironment.app.getHttpServer())
      .post('/evaluate')
      .send({
        userId,
        notificationType: NotificationType.MarketingPush,
        channel: Channel.Push,
        region: Region.EU,
        datetime: '2026-05-21T21:00:00.000Z',
      })
      .expect(200);

    const transactionalResult = await request(testEnvironment.app.getHttpServer())
      .post('/evaluate')
      .send({
        userId,
        notificationType: NotificationType.TransactionalPush,
        channel: Channel.Push,
        region: Region.EU,
        datetime: '2026-05-21T21:00:00.000Z',
      })
      .expect(200);

    expect(marketingResult.body.reason).toBe(DenyReason.QuietHoursActive);
    expect(transactionalResult.body.decision).toBe('allow');
  });

  it('denies marketing sms in EU due to global policy', async () => {
    const response = await request(testEnvironment.app.getHttpServer())
      .post('/evaluate')
      .send({
        userId: 'user-eu-sms',
        notificationType: NotificationType.MarketingSms,
        channel: Channel.Sms,
        region: Region.EU,
        datetime: '2026-05-21T12:00:00.000Z',
      })
      .expect(200);

    expect(response.body).toEqual({
      decision: 'deny',
      reason: DenyReason.BlockedByGlobalPolicy,
    });
  });

  it('is idempotent for repeated preference updates', async () => {
    const userId = 'user-idempotent';
    const commandId = uuidv4();
    const payload = {
      commandId,
      preferences: [
        {
          notificationType: NotificationType.MarketingEmail,
          channel: Channel.Email,
          enabled: false,
        },
      ],
    };

    const first = await request(testEnvironment.app.getHttpServer())
      .post(`/users/${userId}/preferences`)
      .send(payload)
      .expect(200);

    const second = await request(testEnvironment.app.getHttpServer())
      .post(`/users/${userId}/preferences`)
      .send(payload)
      .expect(200);

    expect(second.body).toEqual(first.body);
  });
});
