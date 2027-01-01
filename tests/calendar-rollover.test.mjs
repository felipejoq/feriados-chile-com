import test from 'node:test';
import assert from 'node:assert/strict';
import {calendarForChile, daysBetween, isSunday} from '../src/utils/dates/calendar.ts';
import {DEFAULT_YEAR, REVIEWED_YEARS, plannerStart} from '../src/utils/holidays/coverage.ts';
import {HOLIDAY_COLLECTION_BY_YEAR} from '../src/utils/holidays/holidayCollection.ts';

test('la portada cambia de colección a medianoche de Santiago y no a medianoche UTC', () => {
  assert.deepEqual(calendarForChile(new Date('2027-01-01T02:59:59Z')), {today:'2026-12-31', year:2026});
  assert.deepEqual(calendarForChile(new Date('2027-01-01T03:00:00Z')), {today:'2027-01-01', year:2027});
  assert.equal(calendarForChile(new Date('2027-07-01T03:59:59Z')).today, '2027-06-30');
});

test('un año sin publicar no cambia las etiquetas de los datos ya revisados', () => {
  const last = Math.max(...Object.keys(HOLIDAY_COLLECTION_BY_YEAR).map(Number));
  assert.deepEqual(calendarForChile(new Date(`${last+1}-01-01T12:00:00Z`)), {today:`${last+1}-01-01`, year:last});
  assert.ok(REVIEWED_YEARS.every(year => year in HOLIDAY_COLLECTION_BY_YEAR));
  assert.equal(DEFAULT_YEAR, 2027);
  assert.equal(plannerStart(2027), '2027-01-01');
});

test('días civiles y domingos se calculan según la fecha consultada', () => {
  assert.equal(daysBetween('2027-01-01','2027-03-26'),84);
  assert.equal(daysBetween('2026-12-31','2027-01-01'),1);
  assert.equal(daysBetween('2027-04-03','2027-04-05'),2);
  assert.equal(daysBetween('2027-09-04','2027-09-06'),2);
  assert.equal(isSunday('2027-01-01'),false);
  assert.equal(isSunday('2027-01-03'),true);
});
