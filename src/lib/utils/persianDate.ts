interface PersianDateOptions {
  includeTime?: boolean
  includeYear?: boolean
  separator?: string
  timeSeparator?: string
  latinDigits?: boolean
}

function toDateObj(date: Date | string): Date {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  if (isNaN(dateObj.getTime())) {
    throw new RangeError(`Invalid date: ${date}`)
  }
  return dateObj
}

export function toPersianDate(date: Date | string, options: PersianDateOptions = {}) {
  const {
    includeTime = false,
    includeYear = false,
    separator = '/',
    timeSeparator = ':',
    latinDigits = false,
  } = options

  const dateObj = toDateObj(date)

  // Always request the year so we can reliably strip it later if not wanted.
  const formatOptions: Intl.DateTimeFormatOptions & { numberingSystem?: string } = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    ...(includeTime && {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }),
    ...(latinDigits && { numberingSystem: 'latn' }),
  }

  const persianDate = new Intl.DateTimeFormat('fa-IR', formatOptions).format(dateObj)

  // Replace separators
  let formatted = persianDate.replace(/\//g, separator)

  // Clean time formatting (consume the space already following ، to avoid doubling it)
  if (includeTime) {
    formatted = formatted.replace(/،\s*/g, ' ').replace(/:/g, timeSeparator)
  }

  // Strip the leading year + separator if it wasn't requested
  if (!includeYear) {
    const escapedSep = separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    formatted = formatted.replace(new RegExp(`^[\\u06F0-\\u06F90-9]{4}${escapedSep}`), '')
  }

  return formatted
}

export function addDays(date: Date | string, days: number): Date {
  const dateObj = toDateObj(date)
  const result = new Date(dateObj)
  result.setDate(result.getDate() + days)
  return result
}

export function toPersianDateWithOffset(
  date: Date | string,
  daysToAdd = 0,
  options: PersianDateOptions = {},
) {
  const adjustedDate = daysToAdd !== 0 ? addDays(date, daysToAdd) : date
  return toPersianDate(adjustedDate, options)
}
