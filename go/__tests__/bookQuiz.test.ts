import { describe, expect, it } from "vitest"

import {
  getLoadingColors,
  getStepEmojis,
  selectOption,
} from "@/components/shared/bookQuizModal/helper"
import { ANIMALS, FANTASY, FUNNY, SPORT } from "@/lib/book-quiz/groups"
import { DIGITAL_CQL, MAX_SECTIONS, getLadderSteps, getShownSteps } from "@/lib/book-quiz/ladder"
import { getBookQuizProfile } from "@/lib/book-quiz/profile"
import { getQuestion } from "@/lib/book-quiz/questions"
import {
  BOOKS_PER_STEP,
  type TRankableWork,
  getAgeSpill,
  getStepWorkPool,
  getWorkAgeSpans,
  hasEbookOrAudiobook,
  sortByAgeFit,
  sortDigitalFirst,
} from "@/lib/book-quiz/rank"

// One physical book per age span. Null is an edition without age data.
const work = (workId: string, ...editions: ([number, number] | null)[]): TRankableWork => ({
  workId,
  manifestations: {
    all: editions.map(ages => ({
      materialTypes: [{ materialTypeSpecific: { code: "BOOK" } }],
      audience: ages ? { ages: [{ begin: ages[0], end: ages[1] }] } : null,
    })),
  },
})

// The work with one more edition, of the given material type.
const withEdition = (rankable: TRankableWork, code: string): TRankableWork => ({
  ...rankable,
  manifestations: {
    all: [...rankable.manifestations.all, { materialTypes: [{ materialTypeSpecific: { code } }] }],
  },
})

describe("getBookQuizProfile", () => {
  it("maps answer ids to groups, age range and reading level", () => {
    const profile = getBookQuizProfile({
      genre: ["genre-fantasy"],
      mood: ["mood-funny"],
      subjects: ["subject-animals", "subject-sport"],
      age: ["age-9-10"],
      level: ["level-easy"],
    })
    expect(profile.groups).toEqual([FANTASY, FUNNY, ANIMALS, SPORT])
    expect(profile.ageRanges).toEqual([[9, 10]])
    expect(profile.readingLevel).toBe("easy")
  })

  it("takes several choices in any question, and treats filters as alternatives", () => {
    const profile = getBookQuizProfile({
      genre: ["genre-fantasy", "genre-thriller"],
      age: ["age-6-8", "age-11-12"],
      level: ["level-easy", "level-advanced"],
    })
    expect(profile.groups.map(group => group.label)).toEqual(["Fantasy", "Spænding"])
    expect(profile.ageRanges).toEqual([
      [6, 8],
      [11, 12],
    ])
    // The two reading levels cover every book between them.
    expect(profile.readingLevel).toBeUndefined()
  })

  it("leaves out answers without a mapping", () => {
    const profile = getBookQuizProfile({
      mood: ["mood-any"],
      age: ["age-any"],
      level: ["level-any"],
    })
    expect(profile.groups).toEqual([])
    expect(profile.ageRanges).toEqual([])
    expect(profile.readingLevel).toBeUndefined()
  })
})

describe("getLoadingColors", () => {
  it("gives the content colours without the colour of the quiz", () => {
    expect(getLoadingColors("green")).toEqual(["orange", "blue", "purple", "pink"])
    expect(getLoadingColors("orange")).toEqual(["blue", "purple", "pink"])
    expect(getLoadingColors("purple")).toEqual(["orange", "blue", "pink"])
  })
})

describe("getStepEmojis", () => {
  it("gives the emojis of every answer to a question, in the order they were chosen", () => {
    const emojis = getStepEmojis({
      genre: ["genre-fantasy"],
      mood: null,
      subjects: ["subject-sport", "subject-animals"],
    })

    expect(emojis).toEqual([["🦄"], [], ["⚽", "🐰"], [], []])
  })
})

describe("selectOption", () => {
  const subjects = getQuestion("subjects")

  it("replaces the answer in a question with one choice", () => {
    const answers = selectOption({ genre: ["genre-fantasy"] }, getQuestion("genre"), "genre-scifi")
    expect(answers.genre).toEqual(["genre-scifi"])
  })

  it("follows the question's own setting for one or several choices", () => {
    const genre = { ...getQuestion("genre"), multi: true }
    const answers = selectOption({ genre: ["genre-fantasy"] }, genre, "genre-scifi")
    expect(answers.genre).toEqual(["genre-fantasy", "genre-scifi"])
    expect(getLadderSteps(answers).map(step => step.id)).toEqual([
      "genre-fantasy+genre-scifi",
      "genre-fantasy",
      "genre-scifi",
    ])
  })

  it("adds an option in a multi question and takes it away again", () => {
    const one = selectOption({ subjects: ["subject-animals"] }, subjects, "subject-gaming")
    expect(one.subjects).toEqual(["subject-animals", "subject-gaming"])
    expect(selectOption(one, subjects, "subject-animals").subjects).toEqual(["subject-gaming"])
  })

  it("lets the no-answer option stand alone", () => {
    const none = selectOption(
      { subjects: ["subject-animals", "subject-gaming"] },
      subjects,
      "subject-other"
    )
    expect(none.subjects).toEqual(["subject-other"])
    expect(selectOption(none, subjects, "subject-sport").subjects).toEqual(["subject-sport"])
  })
})

describe("getLadderSteps", () => {
  it("returns every combination of the answers, with most answers first", () => {
    const steps = getLadderSteps({
      genre: ["genre-fantasy"],
      mood: ["mood-funny"],
      subjects: ["subject-animals"],
    })
    expect(steps.map(step => step.id)).toEqual([
      "genre-fantasy+mood-funny+subject-animals",
      "genre-fantasy+mood-funny",
      "genre-fantasy+subject-animals",
      "mood-funny+subject-animals",
      "genre-fantasy",
      "mood-funny",
      "subject-animals",
    ])
  })

  it("counts every subject as its own answer", () => {
    const steps = getLadderSteps({
      genre: ["genre-fantasy"],
      subjects: ["subject-animals", "subject-gaming"],
    })
    expect(steps.map(step => step.id)).toEqual([
      "genre-fantasy+subject-animals+subject-gaming",
      "genre-fantasy+subject-animals",
      "genre-fantasy+subject-gaming",
      "subject-animals+subject-gaming",
      "genre-fantasy",
      "subject-animals",
      "subject-gaming",
    ])
    expect(steps[3].cql).toMatch(
      /^\(phrase\.subject="dyr" OR .*\) AND \(phrase\.subject="gaming" OR .*\) AND \(phrase\.specificmaterialtype=.*\)$/
    )
    expect(steps[3].answers.map(option => option.label)).toEqual(["Dyr", "Gaming"])
  })

  it("leaves out skipped questions and answers without a group", () => {
    const steps = getLadderSteps({
      genre: ["genre-fantasy"],
      mood: ["mood-any"],
      subjects: ["subject-other"],
    })
    expect(steps.map(step => step.id)).toEqual(["genre-fantasy"])
  })

  it("falls back to wide groups when no answer can be searched on", () => {
    const steps = getLadderSteps({
      genre: ["genre-any"],
      mood: ["mood-any"],
      subjects: ["subject-other"],
      age: ["age-6-8"],
    })
    expect(steps.map(step => step.fallback?.label)).toEqual([
      "Romaner",
      "Fakta",
      "Krea og kultur",
      "Mit liv",
    ])
    // A fallback is not an answer.
    expect(steps.every(step => step.answers.length === 0)).toBe(true)
    // The age still applies.
    expect(steps[0].cql).toBe(
      `(phrase.genreandform="romaner") AND (ages within "6 8" NOT ages>=11 NOT ages<=3) AND ${DIGITAL_CQL}`
    )
    // And not when there is an answer to search on.
    expect(getLadderSteps({ mood: ["mood-horror"] }).some(step => step.fallback)).toBe(false)
  })

  it("ANDs the answers and applies the age to every step", () => {
    const steps = getLadderSteps({
      genre: ["genre-fantasy"],
      mood: ["mood-funny"],
      age: ["age-9-10"],
    })
    // The ages may reach two years outside the chosen 9-10.
    expect(steps.find(step => step.id === "genre-fantasy+mood-funny")?.cql).toBe(
      '(phrase.genreandform="fantasy") AND ' +
        '(phrase.genreandform="sjove bøger" OR phrase.subject="sjov") AND ' +
        '(ages within "9 10" NOT ages>=13 NOT ages<=6) AND ' +
        DIGITAL_CQL
    )
    expect(steps.find(step => step.id === "mood-funny")?.cql).toContain('ages within "9 10"')
  })

  it("searches on either of two chosen ages", () => {
    const [step] = getLadderSteps({ genre: ["genre-fantasy"], age: ["age-6-8", "age-11-12"] })
    expect(step.cql).toBe(
      '(phrase.genreandform="fantasy") AND ' +
        '((ages within "6 8" NOT ages>=11 NOT ages<=3) OR ' +
        '(ages within "11 12" NOT ages>=15 NOT ages<=8)) AND ' +
        DIGITAL_CQL
    )
  })

  it("searches on easy-to-read instead of the age when both are chosen", () => {
    const steps = getLadderSteps({
      genre: ["genre-fantasy"],
      age: ["age-9-10"],
      level: ["level-easy"],
    })
    expect(steps.map(step => step.cql)).toEqual([
      `(phrase.genreandform="fantasy") AND phrase.generalaudience="let at læse" AND ${DIGITAL_CQL}`,
    ])
  })

  it("leaves out easy-to-read for a strong reader, and keeps the age", () => {
    const steps = getLadderSteps({
      genre: ["genre-fantasy"],
      age: ["age-9-10"],
      level: ["level-advanced"],
    })
    expect(steps.map(step => step.cql)).toEqual([
      '(phrase.genreandform="fantasy") AND ' +
        '(ages within "9 10" NOT ages>=13 NOT ages<=6) AND ' +
        `${DIGITAL_CQL} NOT phrase.generalaudience="let at læse"`,
    ])
    // Also in the fallbacks.
    const [fallback] = getLadderSteps({ level: ["level-advanced"] })
    expect(fallback.cql).toBe(
      `(phrase.genreandform="romaner") AND ${DIGITAL_CQL} NOT phrase.generalaudience="let at læse"`
    )
  })

  it("only searches on the works with an e-book or audiobook", () => {
    expect(DIGITAL_CQL).toContain('phrase.specificmaterialtype="e-bog"')
    expect(DIGITAL_CQL).toContain('phrase.specificmaterialtype="lydbog (online)"')
    expect(DIGITAL_CQL).not.toContain("podcast")
    // On every step, and in the fallbacks.
    const steps = [
      ...getLadderSteps({ genre: ["genre-fantasy"], mood: ["mood-funny"] }),
      ...getLadderSteps({}),
    ]
    expect(steps.every(step => step.cql.includes(DIGITAL_CQL))).toBe(true)
  })
})

describe("getShownSteps", () => {
  // Five answers give 31 steps.
  const steps = getLadderSteps({
    genre: ["genre-fantasy"],
    mood: ["mood-funny"],
    subjects: ["subject-animals", "subject-gaming", "subject-sport"],
  })
  const ids = (shown: typeof steps) => shown.map(step => step.id)

  it("shows the first steps, up to the most the page has room for, before any search", () => {
    expect(getShownSteps(steps, () => undefined)).toEqual(steps.slice(0, MAX_SECTIONS))
  })

  it("lets the next step in for each step with too few books", () => {
    // The first step found nothing and the fourth less than a row.
    const counts = new Map([
      [steps[0].id, 0],
      [steps[3].id, BOOKS_PER_STEP - 1],
    ])
    const shown = getShownSteps(steps, step => counts.get(step.id))
    expect(ids(shown)).toEqual([1, 2, 4, 5, 6, 7, 8].map(index => steps[index].id))
  })

  it("stops at the first steps with enough books", () => {
    // Only steps with one or two answers have enough books.
    const shown = getShownSteps(steps, step => (step.answers.length <= 2 ? 20 : 1))
    expect(shown).toHaveLength(MAX_SECTIONS)
    expect(shown.every(step => step.answers.length === 2)).toBe(true)
  })

  it("fills up with the steps with few books when there are not enough others", () => {
    const [fantasyFunny, fantasy, funny] = getLadderSteps({
      genre: ["genre-fantasy"],
      mood: ["mood-funny"],
    })
    const counts = new Map([
      [fantasyFunny.id, 2],
      [fantasy.id, 20],
      [funny.id, 0],
    ])
    const shown = getShownSteps([fantasyFunny, fantasy, funny], step => counts.get(step.id))
    // In ladder order, without the step that found nothing.
    expect(ids(shown)).toEqual([fantasyFunny.id, fantasy.id])
  })
})

describe("rank", () => {
  it("reads the age spans of every edition", () => {
    expect(getWorkAgeSpans(work("a", null, [9, 12], [10, 14]))).toEqual([
      [9, 12],
      [10, 14],
    ])
    expect(getWorkAgeSpans(work("a", null))).toEqual([])
  })

  it("counts the years the best fitting edition is outside the chosen range", () => {
    expect(getAgeSpill(work("a", [9, 10]), [[9, 10]])).toBe(0)
    expect(getAgeSpill(work("a", [8, 14]), [[9, 10]])).toBe(5)
    expect(getAgeSpill(work("a", [8, 14], [9, 11]), [[9, 10]])).toBe(1)
    expect(getAgeSpill(work("a", null), [[9, 10]])).toBeNull()
  })

  it("sorts by spill, keeps FBI order on ties and drops no works", () => {
    const pool = sortByAgeFit(
      [
        work("wide", [6, 14]),
        work("unknown", null),
        work("near", [9, 11]),
        work("exact-1", [9, 10]),
        work("exact-2", [9, 10]),
      ],
      [[9, 10]]
    )
    // Works without age data go last.
    expect(pool.map(entry => entry.workId)).toEqual([
      "exact-1",
      "exact-2",
      "near",
      "wide",
      "unknown",
    ])
  })

  it("keeps FBI order when no age is chosen", () => {
    const pool = sortByAgeFit([work("unknown", null), work("wide", [3, 18])], [])
    expect(pool.map(entry => entry.workId)).toEqual(["unknown", "wide"])
  })

  it("knows the works with an e-book or audiobook", () => {
    expect(hasEbookOrAudiobook(work("a", [9, 10]))).toBe(false)
    expect(hasEbookOrAudiobook(withEdition(work("a", [9, 10]), "EBOOK"))).toBe(true)
    expect(hasEbookOrAudiobook(withEdition(work("a", [9, 10]), "AUDIO_BOOK_ONLINE"))).toBe(true)
    expect(hasEbookOrAudiobook(withEdition(work("a", [9, 10]), "PODCAST"))).toBe(false)
  })

  it("puts the works with an e-book or audiobook first and keeps FBI order otherwise", () => {
    const pool = sortDigitalFirst([
      work("book-1", [9, 10]),
      withEdition(work("ebook", [6, 14]), "EBOOK"),
      work("book-2", null),
      withEdition(work("audio", null), "AUDIO_BOOK_ONLINE"),
    ])
    expect(pool.map(entry => entry.workId)).toEqual(["ebook", "audio", "book-1", "book-2"])
  })

  it("puts the works with an e-book or audiobook first, then sorts by spill", () => {
    const pool = getStepWorkPool(
      [
        work("book-exact", [9, 10]),
        withEdition(work("ebook-near", [9, 11]), "EBOOK"),
        work("book-near", [9, 11]),
        withEdition(work("audio-exact", [9, 10]), "AUDIO_BOOK_ONLINE"),
      ],
      [[9, 10]]
    )
    expect(pool.map(entry => entry.workId)).toEqual([
      "audio-exact",
      "ebook-near",
      "book-exact",
      "book-near",
    ])
    // Also when no age is chosen.
    const noAge = getStepWorkPool(
      [work("book", null), withEdition(work("ebook", null), "EBOOK")],
      []
    )
    expect(noAge.map(entry => entry.workId)).toEqual(["ebook", "book"])
  })
})
