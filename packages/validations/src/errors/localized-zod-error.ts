import { z } from "zod"
import type { $ZodErrorMap, $ZodIssue } from "zod/v4/core"
import type { Locale } from "@hirely/i18n/core"

export type Lang = Locale

type Issue = $ZodIssue & {
  expected?: string
  origin?: string
  inclusive?: boolean
  minimum?: number | bigint
  maximum?: number | bigint
  divisor?: number | bigint
  keys?: (string | number)[]
  values?: unknown[]
  format?: string
  prefix?: string
  suffix?: string
  includes?: string
  message?: string
}

const localeErrorMaps: Record<Lang, $ZodErrorMap> = {
  en: z.locales.en().localeError,
  ar: z.locales.ar().localeError,
}

const typeLabels: Record<Lang, Record<string, string>> = {
  en: {
    string: "a string",
    number: "a number",
    boolean: "a boolean",
    array: "an array",
    object: "an object",
    date: "a date",
    bigint: "a bigint",
    nan: "a number",
    null: "null",
    undefined: "a value",
    map: "a map",
    set: "a set",
    symbol: "a symbol",
    function: "a function",
  },
  ar: {
    string: "نصًا",
    number: "رقمًا",
    boolean: "قيمة منطقية",
    array: "مصفوفة",
    object: "كائنًا",
    date: "تاريخًا",
    bigint: "عددًا كبيرًا",
    nan: "رقمًا",
    null: "قيمة فارغة",
    undefined: "قيمة",
    map: "خريطة",
    set: "مجموعة",
    symbol: "رمزًا",
    function: "دالة",
  },
}

const unitLabels: Record<Lang, Record<string, string>> = {
  en: { string: "characters", array: "items", set: "items" },
  ar: { string: "أحرف", array: "عناصر", set: "عناصر" },
}

const formatLabels: Record<Lang, Record<string, string>> = {
  en: {
    email: "email address",
    url: "URL",
    uuid: "UUID",
    emoji: "emoji",
    ipv4: "IPv4 address",
    ipv6: "IPv6 address",
    cidrv4: "IPv4 range",
    cidrv6: "IPv6 range",
    base64: "base64 string",
    base64url: "base64url string",
    json_string: "JSON string",
    date: "date (YYYY-MM-DD)",
    time: "time",
    datetime: "date and time",
    duration: "duration",
    jwt: "JWT",
    nanoid: "NanoID",
    cuid: "CUID",
    cuid2: "CUID2",
    ulid: "ULID",
    guid: "GUID",
  },
  ar: {
    email: "بريد إلكتروني",
    url: "رابط",
    uuid: "UUID",
    emoji: "إيموجي",
    ipv4: "عنوان IPv4",
    ipv6: "عنوان IPv6",
    cidrv4: "نطاق IPv4",
    cidrv6: "نطاق IPv6",
    base64: "نص base64",
    base64url: "نص base64url",
    json_string: "نص JSON",
    date: "تاريخ (YYYY-MM-DD)",
    time: "وقت",
    datetime: "تاريخ ووقت",
    duration: "مدة زمنية",
    jwt: "JWT",
    nanoid: "NanoID",
    cuid: "CUID",
    cuid2: "CUID2",
    ulid: "ULID",
    guid: "GUID",
  },
}

const isEgyptianPhone = (issue: Issue) => issue.path.some((part) => part === "phone")

function formatIssue(lang: Lang, issue: Issue): string | undefined {
  if (issue.code === "custom") {
    if (isEgyptianPhone(issue)) {
      return lang === "ar" ? "يجب إدخال رقم هاتف مصري صالح (010، 011، 012، 015)" : "Please enter a valid Egyptian phone number (010, 011, 012, 015)"
    }
    return issue.message
  }

  if (issue.code === "invalid_type") {
    const expected = issue.expected ?? "value"
    return lang === "ar" ? `يجب أن يكون ${typeLabels.ar[expected] ?? expected}` : `Expected ${typeLabels.en[expected] ?? expected}`
  }

  if (issue.code === "too_small" || issue.code === "too_big") {
    if (isEgyptianPhone(issue)) {
      return lang === "ar" ? "يجب إدخال رقم هاتف مصري صالح (010، 011، 012، 015)" : "Please enter a valid Egyptian phone number (010, 011, 012, 015)"
    }

    const isSmall = issue.code === "too_small"
    const bound = isSmall ? issue.minimum : issue.maximum
    const unit = unitLabels[lang][issue.origin ?? ""] ?? ""
    if (bound === undefined) return undefined

    if (lang === "ar") {
      return `${isSmall ? "يجب ألا يقل عن" : "يجب ألا يزيد عن"} ${bound} ${unit}`.trim()
    }

    const comparison = isSmall ? (issue.inclusive ? "at least" : "more than") : issue.inclusive ? "at most" : "less than"
    return `Must be ${comparison} ${bound} ${unit}`.trim()
  }

  if (issue.code === "not_multiple_of" && issue.divisor !== undefined) {
    return lang === "ar" ? `يجب أن يكون من مضاعفات ${issue.divisor}` : `Must be a multiple of ${issue.divisor}`
  }

  if (issue.code === "unrecognized_keys") {
    const keys = issue.keys?.join(lang === "ar" ? "، " : ", ") ?? ""
    if (lang === "ar") return `حقول غير معروفة: ${keys}`
    return `Unrecognized field${issue.keys?.length === 1 ? "" : "s"}: ${keys}`
  }

  if (issue.code === "invalid_union") {
    return lang === "ar" ? "القيمة لا تطابق أيًا من الصيغ المتوقعة" : "Value does not match any of the expected formats"
  }

  if (issue.code === "invalid_key") return lang === "ar" ? "مفتاح غير صالح" : "Invalid key"
  if (issue.code === "invalid_element") return lang === "ar" ? "عنصر غير صالح" : "Invalid element"

  if (issue.code === "invalid_value") {
    const values = issue.values?.map(String).join(lang === "ar" ? "، " : ", ") ?? ""
    return lang === "ar" ? `يجب أن تكون القيمة إحدى: ${values}` : `Must be one of: ${values}`
  }

  if (issue.code === "invalid_format") {
    if (issue.format === "regex") {
      if (isEgyptianPhone(issue)) {
        return lang === "ar" ? "يجب إدخال رقم هاتف مصري صالح (010، 011، 012، 015)" : "Please enter a valid Egyptian phone number (010, 011, 012, 015)"
      }
      return lang === "ar" ? "صيغة غير صالحة" : "Invalid format"
    }

    if (issue.format === "starts_with" && issue.prefix) {
      return lang === "ar" ? `يجب أن يبدأ بـ "${issue.prefix}"` : `Must start with "${issue.prefix}"`
    }
    if (issue.format === "ends_with" && issue.suffix) {
      return lang === "ar" ? `يجب أن ينتهي بـ "${issue.suffix}"` : `Must end with "${issue.suffix}"`
    }
    if (issue.format === "includes" && issue.includes) {
      return lang === "ar" ? `يجب أن يحتوي على "${issue.includes}"` : `Must include "${issue.includes}"`
    }

    const label = formatLabels[lang][issue.format ?? ""]
    if (!label) return lang === "ar" ? "صيغة غير صالحة" : "Invalid format"
    return lang === "ar" ? `يجب أن يكون ${label} صالحًا` : `Must be a valid ${label}`
  }

  return undefined
}

export function localizedZodError(lang: Lang): $ZodErrorMap {
  return (rawIssue) => {
    const issue = rawIssue as Issue
    const message = formatIssue(lang, issue)
    if (message) return message

    return localeErrorMaps[lang](rawIssue)
  }
}
