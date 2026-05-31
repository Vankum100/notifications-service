import {
  EvaluateNotificationCase,
  GetUserPreferencesCase,
  UpdateUserPreferencesCase,
} from '../../cases/preferences';

export const commandHandlers = [UpdateUserPreferencesCase.Handler];

export const queryHandlers = [
  GetUserPreferencesCase.Handler,
  EvaluateNotificationCase.Handler,
];
