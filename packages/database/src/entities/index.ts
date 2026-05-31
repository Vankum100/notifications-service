import { Channel, NotificationType, PolicyEffect, Region } from '@notification-preferences/interfaces';
import { Column, CreateDateColumn, Entity, PrimaryColumn, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'default_preferences' })
export class DefaultPreferenceOrm {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'notification_type', type: 'varchar' })
  notificationType!: NotificationType;

  @Column({ type: 'varchar' })
  channel!: Channel;

  @Column({ type: 'boolean' })
  enabled!: boolean;
}

@Entity({ name: 'user_channel_preferences' })
export class UserChannelPreferenceOrm {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'varchar' })
  userId!: string;

  @Column({ name: 'notification_type', type: 'varchar' })
  notificationType!: NotificationType;

  @Column({ type: 'varchar' })
  channel!: Channel;

  @Column({ type: 'boolean' })
  enabled!: boolean;

  @CreateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}

@Entity({ name: 'user_quiet_hours' })
export class UserQuietHoursOrm {
  @PrimaryColumn({ name: 'user_id', type: 'varchar' })
  userId!: string;

  @Column({ type: 'varchar' })
  timezone!: string;

  @Column({ name: 'start_time', type: 'varchar' })
  startTime!: string;

  @Column({ name: 'end_time', type: 'varchar' })
  endTime!: string;

  @CreateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}

@Entity({ name: 'global_policies' })
export class GlobalPolicyOrm {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'notification_type', type: 'varchar' })
  notificationType!: NotificationType;

  @Column({ type: 'varchar' })
  channel!: Channel;

  @Column({ type: 'varchar' })
  region!: Region;

  @Column({ type: 'varchar' })
  effect!: PolicyEffect;
}

@Entity({ name: 'preference_commands' })
export class PreferenceCommandOrm {
  @PrimaryColumn({ name: 'command_id', type: 'uuid' })
  commandId!: string;

  @Column({ name: 'user_id', type: 'varchar' })
  userId!: string;

  @Column({ name: 'payload_hash', type: 'varchar' })
  payloadHash!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
