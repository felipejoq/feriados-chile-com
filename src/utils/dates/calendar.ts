import {HOLIDAY_COLLECTION_BY_YEAR, type SupportedHolidayYear} from '../holidays/holidayCollection.ts';

const chileDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit',
});
const years = Object.keys(HOLIDAY_COLLECTION_BY_YEAR).map(Number) as SupportedHolidayYear[];

// Use a single instant for the heading, filters, status and list on each request.
export function calendarForChile(instant = new Date()) {
  const today = chileDate.format(instant);
  const year = years.findLast(y => y <= Number(today.slice(0, 4))) ?? years[0];
  return {today, year};
}

// ISO civil dates, independent of the host timezone and DST changes.
export const daysBetween = (start: string, end: string) => (Date.parse(end) - Date.parse(start)) / 86400000;
export const isSunday = (date: string) => new Date(date).getUTCDay() === 0;
