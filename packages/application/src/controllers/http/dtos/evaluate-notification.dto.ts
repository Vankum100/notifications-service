import { Channel, NotificationType, Region } from '@notification-preferences/interfaces';
import { IsEnum, IsISO8601, IsString } from 'class-validator';

export class EvaluateNotificationBodyDto {
  @IsString()
  userId!: string;

  @IsEnum(NotificationType)
  notificationType!: NotificationType;

  @IsEnum(Channel)
  channel!: Channel;

  @IsEnum(Region)
  region!: Region;

  @IsISO8601()
  datetime!: string;
}
