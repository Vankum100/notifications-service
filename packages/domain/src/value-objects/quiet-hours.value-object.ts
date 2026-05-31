import { Guard, ValueObject } from '@notification-preferences/common';
import { DateTime } from 'luxon';

export interface IQuietHoursProps {
  timezone: string;
  startTime: string;
  endTime: string;
}

export class QuietHoursValueObject extends ValueObject<IQuietHoursProps> {
  static create(props: IQuietHoursProps): QuietHoursValueObject {
    Guard.againstEmptyString(props.timezone, 'timezone');
    Guard.againstEmptyString(props.startTime, 'startTime');
    Guard.againstEmptyString(props.endTime, 'endTime');

    if (!DateTime.now().setZone(props.timezone).isValid) {
      throw new Error(`Invalid timezone: ${props.timezone}`);
    }

    QuietHoursValueObject.validateTimeFormat(props.startTime);
    QuietHoursValueObject.validateTimeFormat(props.endTime);

    return new QuietHoursValueObject(props);
  }

  get timezone(): string {
    return this.props.timezone;
  }

  get startTime(): string {
    return this.props.startTime;
  }

  get endTime(): string {
    return this.props.endTime;
  }

  isActiveAt(datetimeUtc: Date): boolean {
    const local = DateTime.fromJSDate(datetimeUtc, { zone: 'utc' }).setZone(this.props.timezone);
    const currentMinutes = local.hour * 60 + local.minute;
    const startMinutes = QuietHoursValueObject.toMinutes(this.props.startTime);
    const endMinutes = QuietHoursValueObject.toMinutes(this.props.endTime);

    if (startMinutes === endMinutes) {
      return false;
    }

    if (startMinutes < endMinutes) {
      return currentMinutes >= startMinutes && currentMinutes < endMinutes;
    }

    return currentMinutes >= startMinutes || currentMinutes < endMinutes;
  }

  toPlain(): IQuietHoursProps {
    return { ...this.props };
  }

  private static validateTimeFormat(value: string): void {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
      throw new Error(`Invalid time format: ${value}. Expected HH:mm`);
    }
  }

  private static toMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }
}
