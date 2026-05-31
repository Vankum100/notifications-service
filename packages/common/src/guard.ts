export class Guard {
  static againstNullOrUndefined(value: unknown, argumentName: string): void {
    if (value === null || value === undefined) {
      throw new Error(`${argumentName} is null or undefined`);
    }
  }

  static againstEmptyString(value: string, argumentName: string): void {
    if (!value || value.trim().length === 0) {
      throw new Error(`${argumentName} is empty`);
    }
  }
}
