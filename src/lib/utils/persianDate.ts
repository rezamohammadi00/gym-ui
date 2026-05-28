export function toPersianDate(date: any, options = {}) {
  const {
    includeTime = false,
    includeYear = false,
    separator = '/',
    timeSeparator = ':'
  } = options as any;

  const dateObj = typeof date === 'string' ? new Date(date) : date;

  // Build format options dynamically
  const formatOptions = {
    year: includeYear ? 'numeric' : undefined,
    month: '2-digit',
    day: '2-digit',
    ...(includeTime && {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    })
  };

  // Remove undefined fields (Intl does not like undefined)
  Object.keys(formatOptions).forEach(
    key => formatOptions[key] === undefined && delete formatOptions[key]
  );

  const persianDate = new Intl.DateTimeFormat('fa-IR', formatOptions).format(dateObj);

  // Replace separators
  let formatted = persianDate.replace(/\//g, separator);

  // Clean time formatting
  if (includeTime) {
    formatted = formatted.replace(/،/g, ' ').replace(/:/g, timeSeparator);
  }

  // If year is excluded → remove first 4 digits + separator
  if (!includeYear) {
    // Persian digits can be matched safely with regex
    formatted = formatted.replace(/^[\u06F0-\u06F9]{4}[/\-.]/, '');
  }

  return formatted;
}

export function addDays(date: any, days: any) {
  const dateObj = typeof date === 'string' ? new Date(date) : new Date(date);
  dateObj.setDate(dateObj.getDate() + days);
  return dateObj;
}

export function toPersianDateWithOffset(date: any, daysToAdd = 0, options = {}) {
  const adjustedDate = daysToAdd !== 0 ? addDays(date, daysToAdd) : date;
  return toPersianDate(adjustedDate, options);
}
