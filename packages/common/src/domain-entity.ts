export interface IDomainEntityProps {
  createdAt?: Date;
  updatedAt?: Date;
}

export abstract class DomainEntity<TProps, TId> {
  protected readonly props: TProps;
  protected abstract _id: TId;

  protected constructor(params: { id: TId; props: TProps; createdAt?: Date; updatedAt?: Date }) {
    this._id = params.id;
    this.props = params.props;
  }

  get id(): TId {
    return this._id;
  }

  get createdAt(): Date | undefined {
    return (this.props as IDomainEntityProps).createdAt;
  }

  get updatedAt(): Date | undefined {
    return (this.props as IDomainEntityProps).updatedAt;
  }
}
