// PubHub, the API behind Publizon, is shut down, so it is never called. Every
// request answers null at once: the consumers already read null as "nothing
// from Publizon", and a request that cannot reach a closed service would
// otherwise end in the error boundary and take the whole app down.
export const mutator = async <ResponseType>(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  url: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  options: RequestInit
) => null as ResponseType;

export default mutator;

export type ErrorType<ErrorData> = ErrorData;

export type BodyType<BodyData> = BodyData;
