export interface IMapper<TDomain, TOrm, TResponse = unknown> {
  toDomain(orm: TOrm): TDomain;
  toOrm(domain: TDomain): TOrm;
  toResponse?(domain: TDomain): TResponse;
}
