export const HOLIDAY_COLLECTION_BY_YEAR = {
  2024: 'holidays_2024',
  2025: 'holidays_2025',
  2026: 'holidays_2026',
  2027: 'holidays_2027',
} as const;

export type SupportedHolidayYear = keyof typeof HOLIDAY_COLLECTION_BY_YEAR;
