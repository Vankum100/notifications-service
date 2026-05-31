import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitNotificationPreferences1735689600000 implements MigrationInterface {
  name = 'InitNotificationPreferences1735689600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS default_preferences (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        notification_type VARCHAR NOT NULL,
        channel VARCHAR NOT NULL,
        enabled BOOLEAN NOT NULL,
        UNIQUE (notification_type, channel)
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS user_channel_preferences (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id VARCHAR NOT NULL,
        notification_type VARCHAR NOT NULL,
        channel VARCHAR NOT NULL,
        enabled BOOLEAN NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE (user_id, notification_type, channel)
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS user_quiet_hours (
        user_id VARCHAR PRIMARY KEY,
        timezone VARCHAR NOT NULL,
        start_time VARCHAR NOT NULL,
        end_time VARCHAR NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS global_policies (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        notification_type VARCHAR NOT NULL,
        channel VARCHAR NOT NULL,
        region VARCHAR NOT NULL,
        effect VARCHAR NOT NULL,
        UNIQUE (notification_type, channel, region)
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS preference_commands (
        command_id UUID PRIMARY KEY,
        user_id VARCHAR NOT NULL,
        payload_hash VARCHAR NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    await queryRunner.query(`
      INSERT INTO default_preferences (notification_type, channel, enabled) VALUES
        ('transactional_email', 'email', true),
        ('marketing_email', 'email', false),
        ('marketing_sms', 'sms', true),
        ('marketing_push', 'push', true),
        ('transactional_push', 'push', true)
      ON CONFLICT (notification_type, channel) DO NOTHING
    `);

    await queryRunner.query(`
      INSERT INTO global_policies (notification_type, channel, region, effect) VALUES
        ('marketing_sms', 'sms', 'EU', 'deny')
      ON CONFLICT (notification_type, channel, region) DO NOTHING
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS preference_commands');
    await queryRunner.query('DROP TABLE IF EXISTS global_policies');
    await queryRunner.query('DROP TABLE IF EXISTS user_quiet_hours');
    await queryRunner.query('DROP TABLE IF EXISTS user_channel_preferences');
    await queryRunner.query('DROP TABLE IF EXISTS default_preferences');
  }
}
