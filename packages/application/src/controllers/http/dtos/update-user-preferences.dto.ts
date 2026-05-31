import { Channel, NotificationType } from '@notification-preferences/interfaces';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsISO8601,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  ValidateNested,
} from 'class-validator';

export class ChannelPreferenceDto {
  @IsEnum(NotificationType)
  notificationType!: NotificationType;

  @IsEnum(Channel)
  channel!: Channel;

  @IsBoolean()
  enabled!: boolean;
}

export class QuietHoursDto {
  @IsString()
  timezone!: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  startTime!: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  endTime!: string;
}

export class UpdateUserPreferencesBodyDto {
  @IsUUID()
  commandId!: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChannelPreferenceDto)
  preferences?: ChannelPreferenceDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => QuietHoursDto)
  quietHours?: QuietHoursDto | null;
}
