export type CommandProps<T> = Omit<T, never>;

export abstract class BaseCommand {
  readonly correlationId?: string;

  protected constructor(props?: { correlationId?: string }) {
    this.correlationId = props?.correlationId;
  }
}
