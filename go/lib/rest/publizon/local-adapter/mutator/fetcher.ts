// PubHub, the API behind Publizon, is shut down, so it is never called. Every
// request answers null at once: the consumers already read null as "nothing
// from Publizon", while a failing request would disable the loan buttons.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const fetcher = async <ResponseType>(_url: string, _init?: RequestInit) =>
  null as ResponseType

export type ErrorType<ErrorData> = ErrorData

export type BodyType<BodyData> = BodyData
