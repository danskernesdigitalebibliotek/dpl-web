/**
 * @file
 *
 * Build-time script that removes the browser source maps holding WeDoBooks'
 * code, before .next/static is served publicly.
 *
 * Colibrio, bundled by the WeDoBooks SDK, may only be redistributed in a form
 * where its modules are not easily extractable. A source map would hand out
 * the whole SDK bundle as one file, so those maps are deleted along with the
 * reference to them in their chunk.
 */
import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { basename, dirname, join } from "node:path"

const THIRD_PARTY = /wedobooks|colibrio/i

/**
 * @param {string} staticDir
 * @returns {string[]} The removed maps, relative to staticDir.
 */
export function removeWedobooksSourceMaps(staticDir) {
  const files = readdirSync(staticDir, { recursive: true, encoding: "utf8" })
  const maps = files.filter(
    file => file.endsWith(".map") && sourcesOf(join(staticDir, file)).some(s => THIRD_PARTY.test(s))
  )
  // Fail loudly rather than ship WeDoBooks if its sources stop matching.
  if (!maps.length) {
    throw new Error(`No source map in ${staticDir} contains WeDoBooks. Update this script.`)
  }

  for (const map of maps) {
    rmSync(join(staticDir, map))
    const reference = `\n//# sourceMappingURL=${basename(map)}`
    for (const file of files) {
      const path = join(staticDir, file)
      if (dirname(file) !== dirname(map) || file.endsWith(".map")) continue
      const content = readFileSync(path, "utf8")
      if (content.includes(reference)) writeFileSync(path, content.replace(reference, ""))
    }
  }
  return maps
}

/** Turbopack writes index maps, whose sources sit in sections. */
function sourcesOf(mapPath) {
  const map = JSON.parse(readFileSync(mapPath, "utf8"))
  return [map, ...(map.sections ?? []).map(section => section.map)].flatMap(m => m?.sources ?? [])
}

if (import.meta.main) {
  const removed = removeWedobooksSourceMaps(join(import.meta.dirname, "..", ".next", "static"))
  console.info(`Removed WeDoBooks source maps: ${removed.join(", ")}`)
}
