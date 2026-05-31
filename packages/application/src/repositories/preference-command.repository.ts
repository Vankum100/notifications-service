import { Injectable } from '@nestjs/common';
import { PreferenceCommandOrm } from '@notification-preferences/database';
import { EntityManager } from 'typeorm';

export interface IPreferenceCommandRepository {
  register(commandId: string, userId: string, payloadHash: string): Promise<'created' | 'duplicate'>;
  getPayloadHash(commandId: string): Promise<string | null>;
}

@Injectable()
export class PreferenceCommandRepository implements IPreferenceCommandRepository {
  constructor(private readonly entityManager: EntityManager) {}

  async register(
    commandId: string,
    userId: string,
    payloadHash: string,
  ): Promise<'created' | 'duplicate'> {
    try {
      await this.entityManager.getRepository(PreferenceCommandOrm).save({
        commandId,
        userId,
        payloadHash,
      });
      return 'created';
    } catch (error: unknown) {
      if ((error as { code?: string }).code === '23505') {
        return 'duplicate';
      }
      throw error;
    }
  }

  async getPayloadHash(commandId: string): Promise<string | null> {
    const row = await this.entityManager
      .getRepository(PreferenceCommandOrm)
      .findOne({ where: { commandId } });
    return row?.payloadHash ?? null;
  }
}
