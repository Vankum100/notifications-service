import { Injectable } from '@nestjs/common';
import { CommandBus, ICommand, IQuery, QueryBus } from '@nestjs/cqrs';

@Injectable()
export class BusAdapter {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  async query<A extends IQuery, R>(args: A): Promise<R> {
    return this.queryBus.execute<A, R>(args);
  }

  async command<A extends ICommand, R>(args: A): Promise<R> {
    return this.commandBus.execute<A, R>(args);
  }
}
