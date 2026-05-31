export interface SerializedExceptionForResponse {
  error: {
    message: string;
    statusCode: number | string;
    errorCode: string;
  };
}

export abstract class CoreException extends Error {
  abstract readonly statusCode: number;
  abstract readonly errorCode: string;

  protected constructor(message?: string) {
    super(message ?? 'An error occurred');
    Error.captureStackTrace(this, this.constructor);
  }

  toResponse(): SerializedExceptionForResponse {
    return {
      error: {
        message: this.message,
        statusCode: this.statusCode,
        errorCode: this.errorCode,
      },
    };
  }
}
