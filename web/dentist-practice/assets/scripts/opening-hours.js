/**
 * Weekday keys in European order: the week starts on Monday (ISO 8601).
 */
const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

/**
 * Returns the position of a date's weekday in a week that starts on Monday:
 * 0 = Monday ... 6 = Sunday.
 * Date.prototype.getDay() counts from Sunday (0), so the value is shifted by six days.
 */
export function getWeekdayIndex(date) {
    return (date.getDay() + 6) % 7;
}

/**
 * Returns the weekday key of a date, e.g. 'mon'.
 * The date is a parameter, so tests can pass fixed dates instead of depending on today.
 */
export function getWeekdayKey(date) {
    return WEEKDAYS[getWeekdayIndex(date)];
}

/**
 * Marks today's row in the opening hours table.
 * Rows carry data-weekday="mon" and so on. aria-current="date" tells screen readers
 * which row is today, and the same attribute is used for styling.
 */
export function highlightToday(table, date = new Date()) {
    const row = table.querySelector(`tr[data-weekday="${getWeekdayKey(date)}"]`);
    row?.setAttribute('aria-current', 'date');
}
