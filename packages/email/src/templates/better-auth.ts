import { authEmailCopy } from "@hirely/i18n/email/auth-email"
import type { BetterAuthEmailKind, Locale } from "@hirely/types/email"

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }
    return entities[character]!
  })
}

export function renderBetterAuthEmail(kind: BetterAuthEmailKind, url: string, locale: Locale = "en") {
  const rtl = locale === "ar"
  const strings = authEmailCopy[locale][kind]
  const safeUrl = escapeHtml(url)
  const direction = rtl ? "rtl" : "ltr"
  const html = `<!doctype html><html lang="${locale}" dir="${direction}"><body style="margin:0;background:#f4f5f7;font-family:Arial,sans-serif;direction:${direction};color:#17202a"><main style="max-width:560px;margin:40px auto;padding:36px;background:#fff;border-radius:12px"><h1 style="font-size:24px">${strings.title}</h1><p style="font-size:16px;line-height:1.6">${strings.body}</p><p style="margin:32px 0"><a href="${safeUrl}" style="display:inline-block;padding:14px 22px;background:#2563eb;color:#fff;text-decoration:none;border-radius:8px">${strings.action}</a></p><p style="font-size:13px;line-height:1.6;color:#59636e">${strings.footer}</p><p style="font-size:12px;word-break:break-all;color:#59636e">${safeUrl}</p></main></body></html>`
  return { subject: strings.subject, html }
}
