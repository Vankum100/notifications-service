import { NotificationDeliveryPolicyService } from '@notification-preferences/domain';

import { UserPreferencesMapper } from '../../mappers/user-preferences.mapper';
import { PreferenceCommandRepository } from '../../repositories/preference-command.repository';
import { UserPreferencesRepository } from '../../repositories/user-preferences.repository';
import {
  IOC__DELIVERY_POLICY_SERVICE,
  IOC__USER_PREFERENCES_MAPPER,
  IOC__USER_PREFERENCES_REPOSITORY,
} from '../ioc.constants';

export const repositories = [
  UserPreferencesRepository,
  PreferenceCommandRepository,
  {
    provide: IOC__USER_PREFERENCES_REPOSITORY,
    useExisting: UserPreferencesRepository,
  },
];

export const mappers = [
  UserPreferencesMapper,
  {
    provide: IOC__USER_PREFERENCES_MAPPER,
    useExisting: UserPreferencesMapper,
  },
];

export const domainServices = [
  NotificationDeliveryPolicyService,
  {
    provide: IOC__DELIVERY_POLICY_SERVICE,
    useExisting: NotificationDeliveryPolicyService,
  },
];
