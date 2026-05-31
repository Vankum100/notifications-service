import { QuietHoursValueObject } from '../src/value-objects/quiet-hours.value-object';

describe('QuietHoursValueObject', () => {
  it('detects overnight quiet hours', () => {
    const quietHours = QuietHoursValueObject.create({
      timezone: 'Europe/Berlin',
      startTime: '22:00',
      endTime: '08:00',
    });

    const duringQuietHours = new Date('2026-05-21T21:00:00.000Z');
    const outsideQuietHours = new Date('2026-05-21T10:00:00.000Z');

    expect(quietHours.isActiveAt(duringQuietHours)).toBe(true);
    expect(quietHours.isActiveAt(outsideQuietHours)).toBe(false);
  });

  it('detects same-day quiet hours', () => {
    const quietHours = QuietHoursValueObject.create({
      timezone: 'UTC',
      startTime: '09:00',
      endTime: '17:00',
    });

    expect(quietHours.isActiveAt(new Date('2026-05-21T12:00:00.000Z'))).toBe(true);
    expect(quietHours.isActiveAt(new Date('2026-05-21T18:00:00.000Z'))).toBe(false);
  });
});
