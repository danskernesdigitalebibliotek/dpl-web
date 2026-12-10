/**
 * A sample Publizon's own player opens from the material's identifier. There
 * is no file to hand over: Publizon has no sample endpoint, and its player
 * serves an excerpt of every title it lends.
 */
export class DigitalSampleInPlayer {
  readonly provider = "publizon" as const

  private constructor() {}

  static createForPublizon(): DigitalSampleInPlayer {
    return new DigitalSampleInPlayer()
  }
}
