import { Inject, Injectable, Logger } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  IEvaluateNotification,
  IEvaluateNotificationResult,
} from '@notification-preferences/interfaces';
import { NotificationDeliveryPolicyService } from '@notification-preferences/domain';
import { Err, Ok, Result } from 'oxide.ts';

import { IOC__DELIVERY_POLICY_SERVICE } from '../../di/ioc.constants';
import { UserPreferencesRepository } from '../../repositories/user-preferences.repository';

export namespace EvaluateNotificationCase {
  export type Output = Result<IEvaluateNotificationResult, Error>;

  export class Query implements IEvaluateNotification {
    readonly userId: string;
    readonly notificationType: IEvaluateNotification['notificationType'];
    readonly channel: IEvaluateNotification['channel'];
    readonly region: IEvaluateNotification['region'];
    readonly datetime: string;

    constructor(props: IEvaluateNotification) {
      Object.assign(this, props);
    }
  }

  @QueryHandler(Query)
  @Injectable()
  export class Handler implements IQueryHandler<Query, Output> {
    private readonly logger = new Logger(Handler.name);

    constructor(
      private readonly repository: UserPreferencesRepository,
      @Inject(IOC__DELIVERY_POLICY_SERVICE)
      private readonly policyService: NotificationDeliveryPolicyService,
    ) {}

    async execute(query: Query): Promise<Output> {
      try {
        const entity =
          (await this.repository.getByUserId(query.userId)) ??
          (await this.repository.buildFromDefaults(query.userId));

        const [defaults, globalPolicies] = await Promise.all([
          this.repository.getDefaults(),
          this.repository.getGlobalPolicies(),
        ]);

        const result = this.policyService.evaluate({
          notificationType: query.notificationType,
          channel: query.channel,
          region: query.region,
          datetime: new Date(query.datetime),
          preferences: entity.preferences,
          quietHours: entity.quietHours,
          defaults,
          globalPolicies,
        });

        this.logger.log({
          event: 'notification_evaluated',
          userId: query.userId,
          notificationType: query.notificationType,
          channel: query.channel,
          region: query.region,
          decision: result.decision,
          reason: result.reason,
        });

        return Ok(result);
      } catch (error) {
        return Err(error as Error);
      }
    }
  }
}
