// "1 bog" or "7 bøger". A prefix goes in front of the noun: "1 voksenbog".
export const bookCount = (count: number, prefix = "") =>
  count === 1 ? `1 ${prefix}bog` : `${count} ${prefix}bøger`
