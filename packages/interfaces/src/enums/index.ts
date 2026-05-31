export enum NotificationType {
  TransactionalEmail = 'transactional_email',
  MarketingEmail = 'marketing_email',
  MarketingSms = 'marketing_sms',
  MarketingPush = 'marketing_push',
  TransactionalPush = 'transactional_push',
}

export enum Channel {
  Email = 'email',
  Sms = 'sms',
  Push = 'push',
  Messenger = 'messenger',
}

export enum Region {
  EU = 'EU',
  US = 'US',
  GLOBAL = 'GLOBAL',
}

export enum EvaluateDecision {
  Allow = 'allow',
  Deny = 'deny',
}

export enum DenyReason {
  BlockedByGlobalPolicy = 'blocked_by_global_policy',
  UserPreferenceDisabled = 'user_preference_disabled',
  QuietHoursActive = 'quiet_hours_active',
  DefaultDisabled = 'default_disabled',
}

export enum PolicyEffect {
  Allow = 'allow',
  Deny = 'deny',
}
