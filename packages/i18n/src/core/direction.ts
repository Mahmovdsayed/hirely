import { getLocaleConfig } from "./locale-utils"
import type { Direction, LocaleInput } from "./types"

export function getDirection(locale?: LocaleInput): Direction {
  return getLocaleConfig(locale).direction
}
