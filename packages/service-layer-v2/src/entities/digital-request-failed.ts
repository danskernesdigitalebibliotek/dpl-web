import { ApiResultSchema } from "./publizon-schemas"

/**
 * A loan or reservation request Publizon refused with an HTTP error. `code` is
 * Publizon's ApiResponseCode, which callers turn into a text; it is passed
 * through as a number because Publizon sends codes outside its own enum.
 * Biblio refuses with a decision instead - see LoanRequestResult.
 */
export class DigitalRequestFailed {
  readonly failed = true as const
  readonly provider = "publizon" as const
  readonly code: number
  readonly message: string | null

  private constructor(code: number, message: string | null) {
    this.code = code
    this.message = message
  }

  // A refusal without a code says nothing a caller could act on, so it fails
  // like any other error rather than pretending to be one.
  static createFromPublizonError(publizonBody: unknown, error: Error): DigitalRequestFailed {
    const parsed = ApiResultSchema.safeParse(publizonBody)
    if (!parsed.success || parsed.data.code === undefined) {
      throw error
    }
    return new DigitalRequestFailed(parsed.data.code, parsed.data.message ?? null)
  }
}
