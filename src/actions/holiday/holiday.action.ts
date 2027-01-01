import {defineAction} from "astro:actions";
import {z} from "astro/zod";
import {getCollection} from "astro:content";
import {longDate, sortHolidays} from "../../utils/dates/date.ts";
import {isSunday} from "../../utils/dates/calendar.ts";
import type {Holiday} from "../../interfaces/holidays/holiday.ts";
import {HOLIDAY_COLLECTION_BY_YEAR, type SupportedHolidayYear} from "../../utils/holidays/holidayCollection.ts";

export const TodayIsHoliday = defineAction({
  accept: 'json',
  input: z.iso.date(),
  handler: async (today) => {
    const year = Number(today.slice(0, 4)) as SupportedHolidayYear;
    const name = HOLIDAY_COLLECTION_BY_YEAR[year];
    const entries = name ? await getCollection(name) : [];
    const holidays = entries.filter(({data}) => data.date === today).map(({data}) => data);
    if (isSunday(today)) {
      const sunday = entries.find(({data}) => data.description === "Todos los días Domingos");
      if (sunday) holidays.push(sunday.data);
    }

    const message = holidays.length > 0
      ? `🎉 ¡Hoy es feriado!`
      : `😟 Hoy no es feriado`;

    return {
      isHoliday: holidays.length > 0,
      message,
      holidays,
    };
  }
});

export const NextHoliday = defineAction({
  accept: 'json',
  input: z.iso.date(), // Fecha actual en formato 'YYYY-MM-DD'
  handler: async (today) => {
    const collections = await Promise.all(
      Object.entries(HOLIDAY_COLLECTION_BY_YEAR)
        .filter(([year]) => year >= today.slice(0, 4))
        .map(([, name]) => getCollection(name))
    );
    const holidaysCollection = collections.flat() as { data: Holiday }[];

    const futureHolidays = holidaysCollection
      .filter(({ data }) =>
        data.date &&
        data.description !== "Todos los días Domingos" &&
        data.date > today
      )
      .map(({ data }) => data)
      .sort(sortHolidays);

    const nextHoliday = futureHolidays.length > 0 ? futureHolidays[0] : null;

    return {
      hasNextHoliday: !!nextHoliday,
      nextHoliday,
      message: nextHoliday
        ? `🎉 El próximo feriado es el ${longDate(nextHoliday.date)}`
        : "😟 No hay más feriados programados.",
    };
  }
});
