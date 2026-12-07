import { getDirection } from "../core/direction"
import type { LocaleInput } from "../core/types"

export interface NativeRtlController {
  allowRTL(allow: boolean): void
  forceRTL(force: boolean): void
}

export function applyNativeDirection(locale: LocaleInput, controller: NativeRtlController): "ltr" | "rtl" {
  const direction = getDirection(locale)
  const isRtl = direction === "rtl"
  controller.allowRTL(isRtl)
  controller.forceRTL(isRtl)
  return direction
}
