import { CoreException } from './core.error';

export class ValidationException extends CoreException {
  readonly statusCode = 400;
  readonly errorCode = 'VALIDATION_ERROR';

  constructor(message = 'Validation failed') {
    super(message);
  }
}

export class NotFoundException extends CoreException {
  readonly statusCode = 404;
  readonly errorCode = 'NOT_FOUND';

  constructor(message = 'Resource not found') {
    super(message);
  }
}

export class ConflictException extends CoreException {
  readonly statusCode = 409;
  readonly errorCode = 'CONFLICT';

  constructor(message = 'Conflict') {
    super(message);
  }
}
