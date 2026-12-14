import type { DigitalSampleFile } from "./digital-sample-file"
import type { DigitalSampleInPlayer } from "./digital-sample-in-player"

// How a material can be tried before borrowing: a file Biblio hands over, or
// Publizon's player, which needs nothing but the identifier. `provider` tells
// them apart.
export type DigitalSample = DigitalSampleFile | DigitalSampleInPlayer
